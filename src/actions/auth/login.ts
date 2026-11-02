// src/actions/auth/login.ts
import {
  getDeviceDetails,
  getLocationWithFallback,
  getIpAddress,
} from "@/utils/deviceDetails";
import { persistTokens } from "./tokenStorage";

export interface LoginPayload {
  email: string;
  password: string;
  twoFactorToken?: string[];
  device: undefined | string;
  location?: string | null;
  ipAddress?: string | null;
}

export interface LoginResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

export const loginUser = async (values: {
  email: string;
  password: string;
  twoFactorToken?: string[];
}): Promise<LoginResponse> => {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    throw new Error("Authentication API base URL is not configured");
  }

  const deviceDetails = getDeviceDetails();
  const location = await getLocationWithFallback();
  const ipAddress = await getIpAddress();

  const payload: LoginPayload = {
    ...values,
    device: deviceDetails.platform,
    location: location ? `${location.latitude},${location.longitude}` : null,
    ipAddress,
  };

  const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/login`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseData: LoginResponse = await response.json().catch(() => {
    throw new Error("Server returned an invalid response");
  });

  if (!response.ok || !responseData?.status) {
    throw new Error(responseData?.message || "Login failed");
  }

  const accessToken = String(responseData.data.accessToken);
  const refreshToken = String(responseData.data.refreshToken);

  persistTokens(accessToken, refreshToken, values.email);

  return responseData;
};

// Re-export for convenience
export { refreshAccessToken, ensureAccessToken } from "./refreshToken";
export {
  getAccessToken,
  getRefreshToken,
  clearAuthTokens,
  isAccessTokenExpired,
} from "./tokenStorage";