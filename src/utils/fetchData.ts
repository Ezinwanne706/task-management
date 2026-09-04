import Cookies from "js-cookie";

interface FetchDataOptions extends RequestInit {
  skipCurrentDayFilter?: boolean;
  dateParams?: {
    startDate?: string;
    endDate?: string;
  };
  filterDate?: string;
}

// ✅ Extract token management
function getAuthToken(): string | undefined {
  let token = Cookies.get("accessToken");
  if (token === "null" || token === "undefined") {
    token = undefined;
  }
  return token;
}

// ✅ Extract URL date filter logic
function addDateFilterToUrl(
  input: RequestInfo,
  filterDate: string,
  startDateParam: string
): RequestInfo {
  if (typeof input === "string") {
    const url = new URL(input, window.location.origin);
    if (!url.searchParams.has(startDateParam)) {
      url.searchParams.set(startDateParam, filterDate);
    }
    return url.toString();
  }

  if (input instanceof URL) {
    if (!input.searchParams.has(startDateParam)) {
      input.searchParams.set(startDateParam, filterDate);
    }
    return input;
  }

  return input;
}

// ✅ Extract request URL preparation
function prepareRequestUrl(
  input: RequestInfo,
  init: FetchDataOptions,
  method: string
): RequestInfo {
  const { skipCurrentDayFilter = false, dateParams = { startDate: "startDate", endDate: "endDate" }, filterDate } = init;
  
  const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;
  if (!shouldAddDateFilter) return input;

  const currentDate = filterDate || new Date().toISOString().split("T")[0];
  const startDateParam = dateParams.startDate || "startDate";
  
  return addDateFilterToUrl(input, currentDate, startDateParam);
}

// ✅ Extract header construction
function buildHeaders(
  requestHeaders: HeadersInit | undefined,
  isFormData: boolean,
  token: string | undefined
): HeadersInit {
  return {
    ...(requestHeaders ),
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ✅ Extract unauthorized handling
function handleUnauthorized(): void {
  Cookies.remove("accessToken");
  Cookies.remove("refreshToken");
  Cookies.remove("decryptedAccessToken");
  Cookies.remove("decryptedRefreshToken");

  if (typeof window !== "undefined") {
    document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
    window.location.href = "/login?expired=true";
  }

  throw new Error("Unauthorized");
}

// ✅ Extract error response parsing
async function parseErrorResponse(response: Response): Promise<never> {
  const contentType = response.headers.get("content-type");
  const errorText = await response.text();

  if (contentType?.includes("application/json") && errorText) {
    const errorData = JSON.parse(errorText);
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  throw new Error(`HTTP error! status: ${response.status}`);
}

// ✅ Extract success response parsing
async function parseSuccessResponse<T>(response: Response): Promise<T | null> {
  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }
  return null as T;
}

// ✅ Main function - simplified flow
export async function fetchData<T = unknown>(
  input: RequestInfo,
  init: FetchDataOptions = {},
): Promise<T | null> {
  const { headers: requestHeaders, ...requestInit } = init;
  const token = getAuthToken();
  const method = requestInit.method?.toLowerCase() || "get";
  const isFormData = requestInit.body instanceof FormData;

  // Prepare request
  const finalInput = prepareRequestUrl(input, init, method);
  const headers = buildHeaders(requestHeaders, isFormData, token);

  // Execute request
  const res = await fetch(finalInput, {
    ...requestInit,
    headers,
    credentials: "same-origin",
  });

  // Handle responses
  if (res.status === 401 && window.location.pathname !== "/login") {
    handleUnauthorized();
  }

  if (!res.ok) {
    await parseErrorResponse(res);
  }

  return parseSuccessResponse<T>(res);
}