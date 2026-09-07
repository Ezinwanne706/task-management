// e.g. src/actions/auth/forgotPassword.ts
import { fetchData } from "@/utils/fetchData";

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: string;
}

export const forgotPassword = async (
  email: string,
): Promise<ForgotPasswordResponse> => {
  try {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error("Please enter a valid email address");
    }

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/forgot-password`;

    const response = await fetchData<ForgotPasswordResponse>(endpoint, {
      method: "POST",
      body: JSON.stringify({ email } satisfies ForgotPasswordPayload),
    });

    if (!response) {
      throw new Error("No response received from server");
    }

    return response;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Forgot password request failed";

    if (/timeout/i.test(message)) {
      throw new Error("Request timeout. Please check your connection.");
    }
    if (/failed to fetch/i.test(message)) {
      throw new Error("Network error. Cannot reach server.");
    }

    throw error instanceof Error ? error : new Error(message);
  }
};