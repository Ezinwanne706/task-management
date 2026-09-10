// src/actions/auth/refreshToken.ts
import {
  getAccessToken,
  getRefreshToken,
  isAccessTokenExpired,
  isAccessTokenExpiringSoon,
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
 * API only succeeds when the current access token is already expired,
 * OR when the backend allows refreshing with a still-valid token.
 */
export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
      if (!BASE_URL) return null;

      const accessToken = getAccessToken();
      const refreshToken = getRefreshToken();

      if (!accessToken || !refreshToken) {
        return null;
      }

      const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/refresh-token`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          accept: "text/plain",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ accessToken, refreshToken }),
      });

      const data: RefreshTokenResponse = await response.json().catch(() => ({
        statusCode: response.status,
        status: false,
        message: "Invalid refresh response",
        data: null,
      }));

      // Backend says token is still valid — return the current one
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

      // Refresh failed permanently → clear session
      if (response.status === 401 || response.status === 400) {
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
 * - If missing → null
 * - If still valid (with >5 min left) → return it
 * - If expired OR expiring soon → refresh, then return new token
 */
export async function ensureAccessToken(): Promise<string | null> {
  const current = getAccessToken();
  if (!current) return null;

  // Proactive refresh: refresh if < 5 min left OR already expired.
  if (!isAccessTokenExpiringSoon(5 * 60)) {
    return current;
  }

  // If token is expired and refresh fails, return null
  const refreshed = await refreshAccessToken();
  if (refreshed) return refreshed;

  // Refresh failed — if the token is still technically valid, return it
  if (!isAccessTokenExpired()) {
    return current;
  }

  return null;
}