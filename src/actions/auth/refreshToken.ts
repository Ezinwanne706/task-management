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
        return null;
      }

      const endpoint = `${BASE_URL.replace(
        /\/+$/,
        "",
      )}/api/v1/Authentication/refresh-token`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accessToken: accessToken ?? "",
          refreshToken,
        }),
      });

      const data: RefreshTokenResponse = await response.json().catch(() => ({
        statusCode: response.status,
        status: false,
        message: "Invalid refresh response",
        data: null,
      }));

      // Backend: token still valid — keep current access token
      if (
        !response.ok &&
        data?.message?.toLowerCase().includes("has not expired")
      ) {
        return accessToken;
      }

      if (response.ok && data?.status && data?.data?.accessToken) {
        const newAccess = String(data.data.accessToken);
        const newRefresh = String(data.data.refreshToken || refreshToken);
        persistTokens(newAccess, newRefresh);
        return newAccess;
      }

      // Only clear session when refresh token itself is rejected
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
 * Only proactively refresh in the last ~60s (not 5 minutes).
 */
export async function ensureAccessToken(): Promise<string | null> {
  const current = getAccessToken();
  if (!current) return null;

  // More than 60s left → use as-is (avoids "has not expired yet" spam)
  if (!isAccessTokenExpiringSoon(60)) {
    return current;
  }

  const refreshed = await refreshAccessToken();
  if (refreshed) return refreshed;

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

const REFRESH_LEAD_MS = 60 * 1000;
const FALLBACK_POLL_MS = 60 * 1000;

async function scheduleNextRefresh(): Promise<void> {
  if (!schedulerActive) return;

  const remainingSec = getAccessTokenSecondsRemaining();

  if (remainingSec === null) {
    schedulerTimer = setTimeout(scheduleNextRefresh, FALLBACK_POLL_MS);
    return;
  }

  if (remainingSec <= 0) {
    await refreshAccessToken();
    if (schedulerActive) {
      schedulerTimer = setTimeout(scheduleNextRefresh, FALLBACK_POLL_MS);
    }
    return;
  }

  const delayMs = Math.max(remainingSec * 1000 - REFRESH_LEAD_MS, 5_000);

  schedulerTimer = setTimeout(async () => {
    await refreshAccessToken();
    await scheduleNextRefresh();
  }, delayMs);
}

export function startTokenRefreshScheduler(): void {
  if (typeof window === "undefined") return;
  if (schedulerActive) return;

  schedulerActive = true;
  scheduleNextRefresh();
}

export function stopTokenRefreshScheduler(): void {
  schedulerActive = false;
  if (schedulerTimer) {
    clearTimeout(schedulerTimer);
    schedulerTimer = null;
  }
}

export { clearAuthTokens } from "./tokenStorage";
