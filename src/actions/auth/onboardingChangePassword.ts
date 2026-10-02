/* eslint-disable @typescript-eslint/no-explicit-any */
import Cookies from "js-cookie";

export interface OnboardingChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface OnboardingChangePasswordResult {
  statusCode: number;
  status: boolean;
  message: string;
}

export async function onboardingChangePassword(
  payload: OnboardingChangePasswordPayload,
): Promise<OnboardingChangePasswordResult> {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    return {
      statusCode: 500,
      status: false,
      message: "Authentication API is not configured",
    };
  }

  const { currentPassword, newPassword, confirmPassword } = payload;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return {
      statusCode: 400,
      status: false,
      message: "All password fields are required",
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      statusCode: 400,
      status: false,
      message: "New password and confirmation do not match",
    };
  }

  const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
  if (!passwordRegex.test(newPassword)) {
    return {
      statusCode: 400,
      status: false,
      message:
        "Password must be at least 8 characters with uppercase, lowercase, and a number",
    };
  }

  try {
    const token = Cookies.get("accessToken");
    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/change-password`;

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        currentPassword,
        newPassword,
        confirmPassword,
      }),
      cache: "no-store",
    });

    const text = await response.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Invalid server response" };
    }

    const ok =
      response.ok && (data.status === true || data.statusCode === 200);

    return {
      statusCode: data.statusCode ?? response.status,
      status: ok,
      message:
        data.message ||
        (ok ? "Password updated successfully" : "Failed to update password"),
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      status: false,
      message: error?.message || "Unable to update password",
    };
  }
}