/* eslint-disable @typescript-eslint/no-explicit-any */
import Cookies from "js-cookie";
 
interface FetchDataOptions extends RequestInit {
  skipCurrentDayFilter?: boolean;
  dateParams?: {
    startDate?: string;
    endDate?: string;
  };
  filterDate?: string;
  // CHANGE 1: Allow 'credentials' to be passed in
  credentials?: RequestCredentials; 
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
 
  let token = Cookies.get("accessToken");
  if (token === "null" || token === "undefined") {
    token = undefined;
  }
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
    // CHANGE 2: Use the passed credentials, or fall back to "include"
    credentials: init.credentials || "include",
  });
 
  if (res.status === 401 && window.location.pathname !== "/login") {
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
 
