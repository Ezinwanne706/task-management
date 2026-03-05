import Cookies from "js-cookie";

interface FetchDataOptions extends RequestInit {
  skipCurrentDayFilter?: boolean;
  dateParams?: {
    startDate?: string;
    endDate?: string;
  };
  filterDate?: string;
}

export async function fetchData<T = unknown>(
  input: RequestInfo,
  init: FetchDataOptions = {},
): Promise<T | null> {
  const {
    skipCurrentDayFilter = false,
    dateParams = { startDate: "startDate", endDate: "endDate" },
    filterDate,
    ...requestInit
  } = init;

  const token = Cookies.get("accessToken");
  const isFormData = requestInit.body instanceof FormData;

  const method = requestInit.method?.toLowerCase() || "get";
  const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

  let finalInput = input;

  if (shouldAddDateFilter) {
    const currentDate = filterDate || new Date().toISOString().split("T")[0];
    const startDateParam = dateParams.startDate || "startDate";

    if (typeof input === "string") {
      const url = new URL(input, window.location.origin);

      if (!url.searchParams.has(startDateParam)) {
        url.searchParams.set(startDateParam, currentDate);
      }

      finalInput = url.toString();
    } else if (input instanceof URL) {
      if (!input.searchParams.has(startDateParam)) {
        input.searchParams.set(startDateParam, currentDate);
      }

      finalInput = input;
    }
  }

  const res = await fetch(finalInput, {
    ...requestInit,
    headers: {
      ...(requestInit.headers || {}),
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    credentials: "include",
  });

  if (res.status === 401) {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");

    if (typeof window !== "undefined") {
      // store intended url for redirect after login
      document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
      window.location.href = "/login?expired=true";
    }

    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const contentType = res.headers.get("content-type");
    const errorText = await res.text();

    if (contentType?.includes("application/json") && errorText) {
      const errorData = JSON.parse(errorText) as unknown;
      const msg =
        typeof errorData === "object" &&
        errorData !== null &&
        "message" in errorData
          ? String((errorData as { message: unknown }).message)
          : `HTTP error! status: ${res.status}`;
      throw new Error(msg);
    }

    throw new Error(`HTTP error! status: ${res.status}`);
  }

  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const text = await res.text();
    return (text ? JSON.parse(text) : null) as unknown as T;
  }

  return null as unknown as T;
}
