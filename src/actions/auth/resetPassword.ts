// e.g. src/actions/auth/resetPassword.ts
import { fetchData } from "../../utils/fetchData";
import {
  getDeviceDetails,
  getLocationWithFallback,
  getIpAddress,
} from "@/utils/deviceDetails";

export interface ResetPasswordPayload {
  email: string;
  newPassword: string;
  confirmPassword: string;
  token: string;
  ipAddress?: string;
  deviceDetails?: string;
  deviceLocation?: string;
}

export interface ResetPasswordResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: Array<{ code: string; description: string }>;
}

export const resetPassword = async (
  email: string,
  newPassword: string,
  confirmPassword: string,
  token: string,
): Promise<ResetPasswordResponse> => {
  try {
    if (!email) {
      throw new Error("Email is required");
    }
    if (!newPassword) {
      throw new Error("New password is required");
    }
    if (!confirmPassword) {
      throw new Error("Confirm password is required");
    }
    if (newPassword !== confirmPassword) {
      throw new Error("Passwords do not match");
    }
    if (!token || token.length !== 6) {
      throw new Error("Please enter a valid 6-digit OTP");
    }

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      throw new Error(
        "Password must be at least 8 characters with uppercase, lowercase, and numbers",
      );
    }

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const deviceDetails = getDeviceDetails();
    const location = await getLocationWithFallback();
    const ipAddress = await getIpAddress();

    const payload: ResetPasswordPayload = {
      email,
      newPassword,
      confirmPassword,
      token,
      ipAddress: ipAddress || undefined,
      deviceDetails: deviceDetails.platform || "web",
      deviceLocation: location
        ? `${location.latitude},${location.longitude}`
        : undefined,
    };

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/reset-password`;

    const response = await fetchData<ResetPasswordResponse>(endpoint, {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    if (!response) {
      throw new Error("No response received from server");
    }

    return response;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to reset password";

    if (/otp|token/i.test(message)) {
      throw new Error("Invalid or expired verification code");
    }
    if (/timeout/i.test(message)) {
      throw new Error("Request timeout. Please check your connection.");
    }
    if (/failed to fetch/i.test(message)) {
      throw new Error("Network error. Cannot reach server.");
    }

    throw error instanceof Error ? error : new Error(message);
  }
};