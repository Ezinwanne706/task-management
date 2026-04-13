// /* eslint-disable @typescript-eslint/no-explicit-any */

/* eslint-disable @typescript-eslint/no-explicit-any */
import Cookies from "js-cookie";

interface FetchDataOptions extends RequestInit {
  skipCurrentDayFilter?: boolean;
  dateParams?: {
    startDate?: string;
    endDate?: string;
  };
  filterDate?: string;
}

export async function fetchData<T = any>(
  input: RequestInfo,
  init: FetchDataOptions = {},
): Promise<T | null> {
  const {
    skipCurrentDayFilter = false,
    dateParams = { startDate: "startDate", endDate: "endDate" },
    filterDate,
    ...requestInit
  } = init;

  // FIX 1: Only check cookies via js-cookie if we are in the browser
  let token = undefined;
  if (typeof window !== "undefined") {
    token = Cookies.get("accessToken");
    if (token === "null" || token === "undefined") {
      token = undefined;
    }
  }

  const isFormData = requestInit.body instanceof FormData;
  const method = requestInit.method?.toLowerCase() || "get";
  const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

  let finalInput = input;

  if (shouldAddDateFilter) {
    const currentDate = filterDate || new Date().toISOString().split("T")[0];
    const startDateParam = dateParams.startDate || "startDate";

    if (typeof input === "string") {
      // FIX 2: Check window before accessing window.location.origin
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const url = new URL(input, origin || undefined);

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

  // FIX 3: Protect window-based redirection logic
  if (res.status === 401) {
    if (typeof window !== "undefined") {
      if (window.location.pathname !== "/login") {
        Cookies.remove("accessToken");
        Cookies.remove("refreshToken");
        Cookies.remove("decryptedAccessToken");
        Cookies.remove("decryptedRefreshToken");

        document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
        window.location.href = "/login?expired=true";
      }
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const contentType = res.headers.get("content-type");
    const errorText = await res.text();

    if (contentType?.includes("application/json") && errorText) {
      const errorData = JSON.parse(errorText);
      throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
    }
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }

  return null as T;
}
// import Cookies from "js-cookie";

// interface FetchDataOptions extends RequestInit {
//   skipCurrentDayFilter?: boolean;
//   dateParams?: {
//     startDate?: string;
//     endDate?: string;
//   };
//   filterDate?: string;
//   credentials?: RequestCredentials; 
// }

// export async function fetchData<T = any>(
//   input: RequestInfo,
//   init: FetchDataOptions = {},
// ): Promise<T | null> {
//   const {
//     skipCurrentDayFilter = false,
//     dateParams = { startDate: "startDate", endDate: "endDate" },
//     filterDate,
//     ...requestInit
//   } = init;

//   // SAFE GUARD: Only use js-cookie in the browser
//   let token = undefined;
//   if (typeof window !== "undefined") {
//     token = Cookies.get("accessToken");
//     if (token === "null" || token === "undefined") {
//       token = undefined;
//     }
//   }

//   const isFormData = requestInit.body instanceof FormData;
//   const method = requestInit.method?.toLowerCase() || "get";
//   const shouldAddDateFilter = method === "get" && !skipCurrentDayFilter;

//   let finalInput = input;

//   if (shouldAddDateFilter) {
//     const currentDate = filterDate || new Date().toISOString().split("T")[0];
//     const startDateParam = dateParams.startDate || "startDate";

//     if (typeof input === "string") {
//       // SAFE GUARD: Don't use window.location.origin on server
//       const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
//       const url = new URL(input, baseUrl || undefined);

//       if (!url.searchParams.has(startDateParam)) {
//         url.searchParams.set(startDateParam, currentDate);
//       }
//       finalInput = url.toString();
//     }
//   }

//   const res = await fetch(finalInput, {
//     ...requestInit,
//     headers: {
//       ...(requestInit.headers || {}),
//       ...(isFormData ? {} : { "Content-Type": "application/json" }),
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     },
//     credentials: init.credentials || "include",
//   });

//   // SAFE GUARD: Checking 401 status
//   if (res.status === 401) {
//     if (typeof window !== "undefined") {
//       // Only redirect/clear cookies if we are in the browser
//       if (window.location.pathname !== "/login") {
//         Cookies.remove("accessToken");
//         Cookies.remove("refreshToken");
//         document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
//         window.location.href = "/login?expired=true";
//       }
//     }
//     throw new Error("Unauthorized");
//   }

//   if (!res.ok) {
//     const errorText = await res.text();
//     throw new Error(errorText || `HTTP error! status: ${res.status}`);
//   }

//   const contentType = res.headers.get("content-type");
//   if (contentType?.includes("application/json")) {
//     const text = await res.text();
//     return text ? JSON.parse(text) : null;
//   }

//   return null as T;
// }

// /* eslint-disable @typescript-eslint/no-explicit-any */
// import Cookies from "js-cookie";
 
// interface FetchDataOptions extends RequestInit {
//   skipCurrentDayFilter?: boolean;
//   dateParams?: {
//     startDate?: string;
//     endDate?: string;
//   };
//   filterDate?: string;
// }
 
// export async function fetchData<T = any>(
//   input: RequestInfo,
//   init: FetchDataOptions = {},
// ): Promise<T | null> {
//   const {
//     skipCurrentDayFilter = false,
//     dateParams = { startDate: "startDate", endDate: "endDate" },
//     filterDate,
//     ...requestInit
//   } = init;
 
//   let token = Cookies.get("accessToken");
//   if (token === "null" || token === "undefined") {
//     token = undefined;
//   }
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
 
//   const res = await fetch(finalInput, {
//     ...requestInit,
//     headers: {
//       ...(requestInit.headers || {}),
//       ...(isFormData ? {} : { "Content-Type": "application/json" }),
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//     },
//     credentials: "include",
//   });
 
//   if (res.status === 401 && window.location.pathname !== "/login") {
//     Cookies.remove("accessToken");
//     Cookies.remove("refreshToken");
//     Cookies.remove("decryptedAccessToken");
//     Cookies.remove("decryptedRefreshToken");
 
//     if (typeof window !== "undefined") {
//       document.cookie = `intendedUrl=${window.location.pathname}${window.location.search}`;
//       window.location.href = "/login?expired=true";
//     }
 
//     throw new Error("Unauthorized");
//   }
 
//   if (!res.ok) {
//     const contentType = res.headers.get("content-type");
//     const errorText = await res.text();
 
//     if (contentType?.includes("application/json") && errorText) {
//       const errorData = JSON.parse(errorText);
//       throw new Error(errorData.message || `HTTP error! status: ${res.status}`);
//     }
 
//     throw new Error(`HTTP error! status: ${res.status}`);
//   }
 
//   const contentType = res.headers.get("content-type");
//   if (contentType?.includes("application/json")) {
//     const text = await res.text();
//     return text ? JSON.parse(text) : null;
//   }
 
//   return null as T;
// }
 
