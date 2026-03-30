import Cookies from "js-cookie";

const PUBLIC_ENDPOINTS = [
  "/login",
  "/forgot-password",
  "/reset-password",
  "/register",
  "/organisation-signup",
  "/verify-email",
  "/send-email-verification",
];

interface FetchDataOptions extends RequestInit {
  skipCurrentDayFilter?: boolean;
  dateParams?: {
    startDate?: string;
    endDate?: string;
  };
  filterDate?: string;
  skipAuth?: boolean;
}

export async function fetchData<T = unknown>(
  input: RequestInfo,
  init: FetchDataOptions = {},
): Promise<T> {
  const {
    skipCurrentDayFilter = false,
    dateParams = { startDate: "startDate", endDate: "endDate" },
    filterDate,
    skipAuth = false,
    ...requestInit
  } = init;

  const urlString = typeof input === "string" ? input : input.url;

  const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) =>
    urlString?.toLowerCase().includes(endpoint.toLowerCase()),
  );

  const token =
    !isPublicEndpoint && !skipAuth ? Cookies.get("accessToken") : null;

  const isFormData = requestInit.body instanceof FormData;
  const method = requestInit.method?.toLowerCase() || "get";

  let finalInput = input;

  // ✅ Optional date filter (GET only)
  if (method === "get" && !skipCurrentDayFilter) {
    const currentDate = filterDate || new Date().toISOString().split("T")[0];
    const startDateParam = dateParams.startDate || "startDate";

    if (typeof input === "string") {
      const url = new URL(input, window.location.origin);

      if (!url.searchParams.has(startDateParam)) {
        url.searchParams.set(startDateParam, currentDate);
      }

      finalInput = url.toString();
    }
  }
  const headers: Record<string, string> = {
    ...((requestInit.headers as Record<string, string>) || {}),
  };

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(finalInput, {
      ...requestInit,
      headers,
      credentials: "include",
    });
    if (res.status === 401 && !isPublicEndpoint && !skipAuth) {
      Cookies.remove("accessToken");
      Cookies.remove("refreshToken");

      if (typeof window !== "undefined") {
        const currentPath = window.location.pathname;

        const isOnPublicPage = PUBLIC_ENDPOINTS.some((endpoint) =>
          currentPath.includes(endpoint),
        );

        if (!isOnPublicPage) {
          document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
          window.location.href = "/login?expired=true";
        }
      }

      throw new Error("Unauthorized");
    }
    if (!res.ok) {
      const contentType = res.headers.get("content-type");

      if (contentType?.includes("application/json")) {
        const errorData = await res.json();
        throw new Error(errorData?.message);
      }

      const text = await res.text();
      throw new Error(text);
    }
    const contentType = res.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      return await res.json();
    }

    return {} as T;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(message);
  }
}









// // /* eslint-disable @typescript-eslint/no-explicit-any */
// // import Cookies from "js-cookie";

// // interface FetchDataOptions extends RequestInit {
// //   skipCurrentDayFilter?: boolean;
// //   dateParams?: {
// //     startDate?: string;
// //     endDate?: string;
// //   };
// //   filterDate?: string;
// // }

// // export async function fetchData<T = any>(
// //   input: RequestInfo,
// //   init: FetchDataOptions = {},
// // ): Promise<T | null> {
// //   const {
// //     skipCurrentDayFilter = false,
// //     dateParams = { startDate: "startDate", endDate: "endDate" },
// //     filterDate,
// //     ...requestInit
// //   } = init;

// //   let token = Cookies.get("accessToken");
// //   if (token === "null" || token === "undefined") {
// //     token = undefined;
// //   }
// //   const isFormData = requestInit.body instanceof FormData;

// //   const method = requestInit.method?.toLowerCase() || "get";
// //   const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

// //   let finalInput = input;

// //   if (shouldAddDateFilter) {
// //     const currentDate = filterDate || new Date().toISOString().split("T")[0];
// //     const startDateParam = dateParams.startDate || "startDate";

// //     if (typeof input === "string") {
// //       const url = new URL(input, window.location.origin);

// //       if (!url.searchParams.has(startDateParam)) {
// //         url.searchParams.set(startDateParam, currentDate);
// //       }

// //       finalInput = url.toString();
// //     } else if (input instanceof URL) {
// //       if (!input.searchParams.has(startDateParam)) {
// //         input.searchParams.set(startDateParam, currentDate);
// //       }

// //       finalInput = input;
// //     }
// //   }

// //   const res = await fetch(finalInput, {
// //     ...requestInit,
// //     headers: {
// //       ...(requestInit.headers || {}),
// //       ...(isFormData ? {} : { "Content-Type": "application/json" }),
// //       ...(token ? { Authorization: `Bearer ${token}` } : {}),
// //     },
// //     credentials: "include",
// //   });

// //   if (res.status === 401 && window.location.pathname !== "/login") {
// //     Cookies.remove("accessToken");
// //     Cookies.remove("refreshToken");
// //     Cookies.remove("decryptedAccessToken");
// //     Cookies.remove("decryptedRefreshToken");

// //     if (typeof window !== "undefined") {
// //       document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
// //       window.location.href = "/login?expired=true";
// //     }

// //     throw new Error("Unauthorized");
// //   }

// //   if (!res.ok) {
// //     const contentType = res.headers.get("content-type");
// //     const errorText = await res.text();

// //     if (contentType?.includes("application/json") && errorText) {
// //       const errorData = JSON.parse(errorText);
// //       throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
// //     }

// //     throw new Error(`HTTP error! status: ${res.status}`);
// //   }

// //   const contentType = res.headers.get("content-type");
// //   if (contentType?.includes("application/json")) {
// //     const text = await res.text();
// //     return text ? JSON.parse(text) : null;
// //   }

// //   return null as T;
// // }

// import Cookies from "js-cookie";

// // List of public endpoints that don't need authentication
// const PUBLIC_ENDPOINTS = [
//   '/login',
//   '/forgot-password',
//   '/reset-password',
//   '/register',
//   '/organisation-signup',
//   '/verify-email',
//   '/send-email-verification'
// ];

// interface FetchDataOptions extends RequestInit {
//   skipCurrentDayFilter?: boolean;
//   dateParams?: {
//     startDate?: string;
//     endDate?: string;
//   };
//   filterDate?: string;
//   skipAuth?: boolean;
// }

// export async function fetchData<T = unknown>(
//   input: RequestInfo,
//   init: FetchDataOptions = {},
// ): Promise<T | null> {
//   const {
//     skipCurrentDayFilter = false,
//     dateParams = { startDate: "startDate", endDate: "endDate" },
//     filterDate,
//     skipAuth = false,
//     ...requestInit
//   } = init;

//   // Check if this is a public endpoint
//   const urlString = typeof input === 'string' ? input : input.url;
//   const isPublicEndpoint = PUBLIC_ENDPOINTS.some(endpoint =>
//     urlString?.toLowerCase().includes(endpoint.toLowerCase())
//   );

//   // Only get token if not a public endpoint and not explicitly skipped
//   const token = !isPublicEndpoint && !skipAuth ? Cookies.get("accessToken") : null;

//   const isFormData = requestInit.body instanceof FormData;

//   const method = requestInit.method?.toLowerCase() || "get";
//   const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

//   let finalInput = input;

//   if (shouldAddDateFilter) {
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

//   // Build headers
//   const headers: Record<string, string> = {
//     ...(requestInit.headers as Record<string, string> || {}),
//   };

//   // Add Content-Type if not FormData
//   if (!isFormData) {
//     headers["Content-Type"] = "application/json";
//   }

//   // Only add Authorization header if we have a token
//   if (token) {
//     headers["Authorization"] = `Bearer ${token}`;
//   }

//   console.log('🔵 fetchData Request:', {
//     url: finalInput,
//     method: requestInit.method,
//     headers,
//     body: requestInit.body ? (isFormData ? 'FormData' : JSON.stringify(requestInit.body)) : undefined
//   });

//   const res = await fetch(finalInput, {
//     ...requestInit,
//     headers,
//     credentials: "include",
//   });

//   console.log('🔵 fetchData Response:', {
//     status: res.status,
//     statusText: res.statusText,
//     headers: Object.fromEntries(res.headers)
//   });

//   // Handle 401 only for authenticated endpoints
//   if (res.status === 401 && !isPublicEndpoint && !skipAuth) {
//     Cookies.remove("accessToken");
//     Cookies.remove("refreshToken");

//     if (typeof window !== "undefined") {
//       const currentPath = window.location.pathname;
//       const isOnPublicPage = PUBLIC_ENDPOINTS.some(endpoint =>
//         currentPath.includes(endpoint)
//       );

//       if (!isOnPublicPage) {
//         document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
//         window.location.href = "/login?expired=true";
//       }
//     }

//     throw new Error("Unauthorized");
//   }

//   if (!res.ok) {
//     const contentType = res.headers.get("content-type");
//     const errorText = await res.text();

//     console.error('🔴 fetchData Error:', {
//       status: res.status,
//       statusText: res.statusText,
//       body: errorText
//     });

//     if (contentType?.includes("application/json") && errorText) {
//       try {
//         const errorData = JSON.parse(errorText);
//         const msg = errorData.message || `HTTP error! status: ${res.status}`;
//         throw new Error(msg);
//       } catch {
//         throw new Error(`HTTP error! status: ${res.status}`);
//       }
//     }

//     throw new Error(`HTTP error! status: ${res.status}`);
//   }

//   const contentType = res.headers.get("content-type");
//   if (contentType?.includes("application/json")) {
//     const text = await res.text();
//     if (text) {
//       try {
//         return JSON.parse(text) as T;
//       } catch {
//         return null;
//       }
//     }
//     return null;
//   }

//   return null as unknown as T;
// }
