// src/actions/auth/refreshToken.ts
import {
  getAccessToken,
  getRefreshToken,
  isAccessTokenExpired,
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
 * API only succeeds when the current access token is already expired.
 * Body: { accessToken, refreshToken }
 */
export async function refreshAccessToken(): Promise<string | null> {
  // Dedupe concurrent refresh calls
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

      // Backend returns 400 "Access token has not expired yet"
      // Only call refresh when access JWT is expired
      if (!isAccessTokenExpired()) {
        return accessToken;
      }

      const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/refresh-token`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          accept: "text/plain",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accessToken,
          refreshToken,
        }),
      });

      const data: RefreshTokenResponse = await response.json().catch(() => ({
        statusCode: response.status,
        status: false,
        message: "Invalid refresh response",
        data: null,
      }));

      // Still valid according to server — keep current access token
      if (
        !response.ok &&
        data?.message?.toLowerCase().includes("has not expired")
      ) {
        return accessToken;
      }

      if (!response.ok || !data?.status || !data?.data?.accessToken) {
        // Refresh failed permanently → clear session
        if (response.status === 401 || response.status === 400) {
          clearAuthTokens();
        }
        return null;
      }

      const newAccess = String(data.data.accessToken);
      const newRefresh = String(data.data.refreshToken || refreshToken);
      persistTokens(newAccess, newRefresh);
      return newAccess;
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
 * - If still valid → return it
 * - If expired → refresh, then return new token
 */
export async function ensureAccessToken(): Promise<string | null> {
  const current = getAccessToken();
  if (!current) return null;

  if (!isAccessTokenExpired()) {
    return current;
  }

  return refreshAccessToken();
}