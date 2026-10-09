import Cookies from "js-cookie";
import {
  ensureAccessToken,
  refreshAccessToken,
} from "@/actions/auth/refreshToken";
import {
  clearAuthTokens,
  getAccessToken,
  isAccessTokenExpired,
} from "@/actions/auth/tokenStorage";

interface FetchDataOptions extends RequestInit {
  skipCurrentDayFilter?: boolean;
  dateParams?: {
    startDate?: string;
    endDate?: string;
  };
  filterDate?: string;
  /** Internal: prevent infinite retry after one refresh */
  _retry?: boolean;
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  if (window.location.pathname === "/login") return;

  clearAuthTokens();
  Cookies.remove("decryptedAccessToken");
  Cookies.remove("decryptedRefreshToken");

  document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}; path=/`;
  window.location.href = "/login?expired=true";
}

function buildInputWithDateFilter(
  input: RequestInfo,
  init: FetchDataOptions,
): RequestInfo {
  const {
    skipCurrentDayFilter = false,
    dateParams = { startDate: "startDate", endDate: "endDate" },
    filterDate,
  } = init;

  const method = init.method?.toLowerCase() || "get";
  const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

  if (!shouldAddDateFilter) return input;

  const currentDate = filterDate || new Date().toISOString().split("T")[0];
  const startDateParam = dateParams.startDate || "startDate";

  if (typeof input === "string") {
    const url = new URL(input, window.location.origin);
    if (!url.searchParams.has(startDateParam)) {
      url.searchParams.set(startDateParam, currentDate);
    }
    return url.toString();
  }

  if (input instanceof URL) {
    if (!input.searchParams.has(startDateParam)) {
      input.searchParams.set(startDateParam, currentDate);
    }
    return input;
  }

  return input;
}

function isRefreshEndpoint(input: RequestInfo): boolean {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : "";
  return url.includes("/Authentication/refresh-token");
}

function shouldForceLogin(): boolean {
  const token = getAccessToken();
  if (!token) return true;
  try {
    return isAccessTokenExpired();
  } catch {
    return true;
  }
}

export async function fetchData<T = unknown>(
  input: RequestInfo,
  init: FetchDataOptions = {},
): Promise<T | null> {
  const {
    skipCurrentDayFilter = false,
    dateParams = { startDate: "startDate", endDate: "endDate" },
    filterDate,
    _retry = false,
    ...requestInit
  } = init;

  let token: string | null | undefined = null;
  if (typeof window !== "undefined" && !isRefreshEndpoint(input)) {
    token = await ensureAccessToken();
  } else {
    token = getAccessToken();
  }

  if (token === "null" || token === "undefined") {
    token = null;
  }

  // Fall back to cookie if ensure returned null but session may still be usable
  if (!token) {
    token = getAccessToken();
  }

  const isFormData = requestInit.body instanceof FormData;
  const finalInput = buildInputWithDateFilter(input, {
    skipCurrentDayFilter,
    dateParams,
    filterDate,
    method: requestInit.method,
  });

  const res = await fetch(finalInput, {
    ...requestInit,
    headers: {
      ...(requestInit.headers || {}),
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "same-origin",
  });

  // Access rejected → try refresh once, then retry
  if (
    res.status === 401 &&
    !_retry &&
    typeof window !== "undefined" &&
    window.location.pathname !== "/login" &&
    !isRefreshEndpoint(input)
  ) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      return fetchData<T>(input, {
        ...init,
        _retry: true,
      });
    }

    // Refresh failed — only force login if the session is truly dead
    if (shouldForceLogin()) {
      redirectToLogin();
      throw new Error("Unauthorized");
    }

    // Token still valid: treat as permission / request error, not session expiry
    throw new Error("Unauthorized");
  }

  if (res.status === 401) {
    if (
      typeof window !== "undefined" &&
      window.location.pathname !== "/login" &&
      shouldForceLogin()
    ) {
      redirectToLogin();
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const contentType = res.headers.get("content-type");
    const errorText = await res.text();

    if (contentType?.includes("application/json") && errorText) {
      try {
        const errorData = JSON.parse(errorText);
        throw new Error(
          errorData.message || `HTTP error! status: ${res.status}`,
        );
      } catch (e) {
        if (
          e instanceof Error &&
          e.message !== `HTTP error! status: ${res.status}`
        ) {
          throw e;
        }
        throw new Error(errorText || `HTTP error! status: ${res.status}`);
      }
    }

    throw new Error(errorText || `HTTP error! status: ${res.status}`);
  }

  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const text = await res.text();
    return text ? (JSON.parse(text) as T) : null;
  }

  return null as T;
}
