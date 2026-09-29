// import Cookies from "js-cookie";
// import {
//   ensureAccessToken,
//   refreshAccessToken,
//   clearAuthTokens,
// } from "@/actions/auth/refreshToken";

// interface FetchDataOptions extends RequestInit {
//   skipCurrentDayFilter?: boolean;
//   dateParams?: {
//     startDate?: string;
//     endDate?: string;
//   };
//   filterDate?: string;
//   /** Skip auth refresh (e.g. login / public endpoints) */
//   skipAuthRefresh?: boolean;
// }

// function redirectToLogin() {
//   if (typeof window === "undefined") return;
//   if (window.location.pathname === "/login") return;

//   clearAuthTokens();
//   document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}; path=/`;
//   window.location.href = "/login?expired=true";
// }

// export async function fetchData<T = unknown>(
//   input: RequestInfo,
//   init: FetchDataOptions = {},
// ): Promise<T | null> {
//   const {
//     skipCurrentDayFilter = false,
//     dateParams = { startDate: "startDate", endDate: "endDate" },
//     filterDate,
//     skipAuthRefresh = false,
//     ...requestInit
//   } = init;

//   // Prefer cookie; ensureAccessToken only refreshes when JWT is already expired
//   let token: string | undefined | null = Cookies.get("accessToken");
//   if (token === "null" || token === "undefined") token = undefined;

//   if (!skipAuthRefresh && typeof window !== "undefined") {
//     try {
//       const ensured = await ensureAccessToken();
//       if (ensured) token = ensured;
//     } catch {
//       // keep cookie token if ensure fails
//     }
//   }

//   const isFormData = requestInit.body instanceof FormData;
//   const method = (requestInit.method || "GET").toLowerCase();
//   const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

//   let finalInput = input;

//   if (shouldAddDateFilter && typeof window !== "undefined") {
//     const currentDate = filterDate || new Date().toISOString().split("T")[0];
//     const startDateParam = dateParams.startDate || "startDate";

//     if (typeof input === "string") {
//       const url = new URL(input, window.location.origin);
//       if (!url.searchParams.has(startDateParam)) {
//         url.searchParams.set(startDateParam, currentDate);
//       }
//       finalInput = url.toString();
//     } else if (input instanceof URL) {
//       if (!input.searchParams.has(startDateParam)) {
//         input.searchParams.set(startDateParam, currentDate);
//       }
//       finalInput = input;
//     }
//   }

//   const buildHeaders = (authToken?: string | null): HeadersInit => ({
//     ...(requestInit.headers || {}),
//     ...(isFormData ? {} : { "Content-Type": "application/json" }),
//     ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
//   });

//   const doFetch = (authToken?: string | null) =>
//     fetch(finalInput, {
//       ...requestInit,
//       headers: buildHeaders(authToken),
//       credentials: "same-origin",
//     });

//   let res = await doFetch(token);

//   /**
//    * Access JWT expired → API returns 401.
//    * Do NOT clear cookies first: refresh needs the *expired* access token
//    * in the request body (staging auth service).
//    * Refresh once, retry the same request, only then log out.
//    */
//   if (
//     res.status === 401 &&
//     !skipAuthRefresh &&
//     typeof window !== "undefined" &&
//     window.location.pathname !== "/login"
//   ) {
//     const newToken = await refreshAccessToken();
//     if (newToken) {
//       res = await doFetch(newToken);
//     } else {
//       redirectToLogin();
//       throw new Error("Unauthorized");
//     }
//   }

//   // Still 401 after refresh (or public call without refresh)
//   if (res.status === 401) {
//     redirectToLogin();
//     throw new Error("Unauthorized");
//   }

//   if (!res.ok) {
//     const contentType = res.headers.get("content-type");
//     const errorText = await res.text();

//     if (contentType?.includes("application/json") && errorText) {
//       try {
//         const errorData = JSON.parse(errorText);
//         throw new Error(
//           errorData.message || `HTTP error! status: ${res.status}`,
//         );
//       } catch (e) {
//         if (
//           e instanceof Error &&
//           e.message !== `HTTP error! status: ${res.status}`
//         ) {
//           throw e;
//         }
//         throw new Error(`HTTP error! status: ${res.status}`);
//       }
//     }

//     throw new Error(`HTTP error! status: ${res.status}`);
//   }

//   const contentType = res.headers.get("content-type");
//   if (contentType?.includes("application/json")) {
//     const text = await res.text();
//     return text ? (JSON.parse(text) as T) : null;
//   }

//   return null as T;
// }


// src/utils/fetchData.ts
import Cookies from "js-cookie";
import {
  ensureAccessToken,
  refreshAccessToken,
} from "@/actions/auth/refreshToken";
import { clearAuthTokens, getAccessToken } from "@/actions/auth/tokenStorage";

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

  // Prefer a valid (or freshly refreshed) access token before the request.
  let token: string | null | undefined = null;
  if (typeof window !== "undefined" && !isRefreshEndpoint(input)) {
    token = await ensureAccessToken();
  } else {
    token = getAccessToken();
  }

  if (token === "null" || token === "undefined") {
    token = null;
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

  // Access expired / rejected → try refresh once, then retry original request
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

    redirectToLogin();
    throw new Error("Unauthorized");
  }

  if (res.status === 401) {
    if (
      typeof window !== "undefined" &&
      window.location.pathname !== "/login"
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