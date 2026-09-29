// import {
//   getAccessToken,
//   getRefreshToken,
//   isAccessTokenExpired,
//   persistTokens,
//   clearAuthTokens,
//   getRefreshDelayMs,
// } from "./tokenStorage";

// export interface RefreshTokenResponse {
//   statusCode: number;
//   status: boolean;
//   message: string;
//   data: {
//     accessToken: string;
//     refreshToken: string;
//   } | null;
// }

// export type EnsureOutcome =
//   | "fresh" // still valid, no network call
//   | "refreshed" // got new tokens
//   | "not-expired-yet" // API refused because JWT still valid
//   | "failed" // refresh failed, session may still have refresh token
//   | "no-session"; // no refresh token

// let refreshPromise: Promise<string | null> | null = null;

// export async function refreshAccessToken(): Promise<string | null> {
//   if (refreshPromise) return refreshPromise;

//   refreshPromise = (async () => {
//     try {
//       const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
//       if (!BASE_URL) return null;

//       const accessToken = getAccessToken();
//       const refreshToken = getRefreshToken();

//       // Need both: API wants expired access JWT in the body
//       if (!refreshToken || !accessToken) return null;

//       const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/refresh-token`;

//       const response = await fetch(endpoint, {
//         method: "POST",
//         headers: {
//           accept: "application/json",
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ accessToken, refreshToken }),
//       });

//       const data: RefreshTokenResponse = await response.json().catch(() => ({
//         statusCode: response.status,
//         status: false,
//         message: "Invalid refresh response",
//         data: null,
//       }));

//       const msg = (data?.message || "").toLowerCase();

//       if (msg.includes("has not expired") || msg.includes("not expired yet")) {
//         return accessToken;
//       }

//       if (response.ok && data?.status && data?.data?.accessToken) {
//         const newAccess = String(data.data.accessToken);
//         const newRefresh = String(data.data.refreshToken || refreshToken);
//         persistTokens(newAccess, newRefresh);
//         return newAccess;
//       }

//       // Do NOT clear refresh on generic 400 — only hard 401
//       if (response.status === 401) {
//         clearAuthTokens();
//       }

//       return null;
//     } catch {
//       return null;
//     } finally {
//       refreshPromise = null;
//     }
//   })();

//   return refreshPromise;
// }

// /**
//  * Prefer this from SessionKeepAlive / fetch layer.
//  * Only hits the network when the access JWT is expired.
//  */
// export async function ensureFreshAccessToken(): Promise<EnsureOutcome> {
//   if (!getRefreshToken()) return "no-session";

//   if (!isAccessTokenExpired()) {
//     return "fresh";
//   }

//   const token = await refreshAccessToken();
//   if (token) {
//     // If API said not expired, we still have the old token
//     if (!isAccessTokenExpired()) return "refreshed";
//     // New token stored
//     return "refreshed";
//   }

//   return "failed";
// }

// /** Back-compat for fetchData */
// export async function ensureAccessToken(): Promise<string | null> {
//   const outcome = await ensureFreshAccessToken();
//   if (outcome === "no-session") return null;
//   return getAccessToken();
// }

// export { clearAuthTokens, getRefreshDelayMs } from "./tokenStorage";

// src/actions/auth/refreshToken.ts
// src/actions/auth/refreshToken.ts
// src/actions/auth/refreshToken.ts
import {
  getAccessToken,
  getRefreshToken,
  isAccessTokenExpired,
  isAccessTokenExpiringSoon,
  getAccessTokenSecondsRemaining,
  persistTokens,
  clearAuthTokens,
} from "./tokenStorage";

export interface RefreshTokenResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  } | null;
}

let refreshPromise: Promise<string | null> | null = null;

/**
 * Refresh access token using the auth service.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
      if (!BASE_URL) return null;

      const accessToken = getAccessToken();
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        // Without a refresh token, nothing can revive the session.
        return null;
      }

      const endpoint = `${BASE_URL.replace(
        /\/+$/,
        "",
      )}/api/v1/Authentication/refresh-token`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          accept: "text/plain",
          "Content-Type": "application/json",
        },
        // Send whatever access token we have (may be empty if missing).
        body: JSON.stringify({ accessToken: accessToken ?? "", refreshToken }),
      });

      const data: RefreshTokenResponse = await response.json().catch(() => ({
        statusCode: response.status,
        status: false,
        message: "Invalid refresh response",
        data: null,
      }));

      // Backend says token is still valid — return current
      if (
        !response.ok &&
        data?.message?.toLowerCase().includes("has not expired")
      ) {
        return accessToken;
      }

      // Refresh succeeded
      if (response.ok && data?.status && data?.data?.accessToken) {
        const newAccess = String(data.data.accessToken);
        const newRefresh = String(data.data.refreshToken || refreshToken);
        persistTokens(newAccess, newRefresh);
        return newAccess;
      }

      // ⚠️ Only clear the session when the refresh token itself is rejected
      // (401). A 400 or a network blip should NOT nuke the session — we
      // want the next retry to be able to succeed.
      if (response.status === 401) {
        clearAuthTokens();
      }
      return null;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

/**
 * Ensure a usable access token before an API call.
 */
export async function ensureAccessToken(): Promise<string | null> {
  const current = getAccessToken();
  if (!current) return null;

  // If more than 5 min left, just use it.
  if (!isAccessTokenExpiringSoon(5 * 60)) {
    return current;
  }

  const refreshed = await refreshAccessToken();
  if (refreshed) return refreshed;

  // Refresh failed — if the token is still technically valid, keep it.
  if (!isAccessTokenExpired()) {
    return current;
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Background refresh scheduler                                        */
/* ------------------------------------------------------------------ */

let schedulerTimer: ReturnType<typeof setTimeout> | null = null;
let schedulerActive = false;

/**
 * Refresh this many ms before the JWT actually expires.
 * 60 s gives us a wide safety margin.
 */
const REFRESH_LEAD_MS = 60 * 1000;

/** Fallback poll when we can't compute a precise delay. */
const FALLBACK_POLL_MS = 60 * 1000; // 1 min

async function scheduleNextRefresh(): Promise<void> {
  if (!schedulerActive) return;

  const remainingSec = getAccessTokenSecondsRemaining();
  // console.log("⏱️ Scheduler tick. Token remaining (s):", remainingSec);

  // No token → stop; user is logged out or still logging in.
  if (remainingSec === null) {
    schedulerTimer = setTimeout(scheduleNextRefresh, FALLBACK_POLL_MS);
    return;
  }

  // Already expired → refresh now, then poll again.
  if (remainingSec <= 0) {
    await refreshAccessToken();
    if (schedulerActive) {
      schedulerTimer = setTimeout(scheduleNextRefresh, FALLBACK_POLL_MS);
    }
    return;
  }

  // Schedule refresh at (remainingSec - 60 s).
  const delayMs = Math.max(remainingSec * 1000 - REFRESH_LEAD_MS, 5_000);

  schedulerTimer = setTimeout(async () => {
    await refreshAccessToken();
    await scheduleNextRefresh();
  }, delayMs);
}

/**
 * Start the background refresh timer.
 * Call after login (and once on app mount if a token exists).
 * Idempotent — safe to call multiple times.
 */
export function startTokenRefreshScheduler(): void {
  if (typeof window === "undefined") return;
  if (schedulerActive) return;

  schedulerActive = true;
  scheduleNextRefresh();
}

/** Stop the scheduler (e.g., on logout). */
export function stopTokenRefreshScheduler(): void {
  schedulerActive = false;
  if (schedulerTimer) {
    clearTimeout(schedulerTimer);
    schedulerTimer = null;
  }
}
