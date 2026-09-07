// e.g. src/actions/auth/changePassword.ts
import Cookies from "js-cookie";

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: Array<{ code: string; description: string }>;
}

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): Promise<ChangePasswordResponse> => {
  try {
    if (!currentPassword) {
      throw new Error("Current password is required");
    }
    if (!newPassword) {
      throw new Error("New password is required");
    }
    if (newPassword !== confirmPassword) {
      throw new Error("New password and confirmation do not match");
    }

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      throw new Error(
        "Password must be at least 8 characters with uppercase, lowercase, and numbers",
      );
    }

    if (currentPassword === newPassword) {
      throw new Error("New password must be different from current password");
    }

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const token = Cookies.get("accessToken");
    if (!token) {
      throw new Error("Session expired. Please login again.");
    }

    const payload: ChangePasswordPayload = {
      currentPassword,
      newPassword,
      confirmPassword,
    };

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/change-password`;

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();

    if (!response.ok) {
      try {
        const errorData = JSON.parse(responseText);
        const msg = errorData.message || "";

        if (/current password/i.test(msg)) {
          throw new Error("Current password is incorrect");
        }
        if (/match/i.test(msg)) {
          throw new Error("New password and confirmation do not match");
        }
        if (/same/i.test(msg)) {
          throw new Error(
            "New password must be different from current password",
          );
        }

        throw new Error(
          msg || `Failed to change password: ${response.status}`,
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.message && !err.message.startsWith("{")) {
          throw err;
        }
        throw new Error(
          responseText || `HTTP error! status: ${response.status}`,
        );
      }
    }

    return JSON.parse(responseText) as ChangePasswordResponse;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to change password";

    if (/unauthorized|401/i.test(message)) {
      throw new Error("Session expired. Please login again.");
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