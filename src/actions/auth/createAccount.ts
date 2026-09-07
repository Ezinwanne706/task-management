// actions/auth/createAccount.ts
"use server";

import { fetchData } from "../../utils/fetchData";

export interface CreateAccountPayload {
  adminFirstName: string;
  adminLastName: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface CreateAccountResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: Array<{ code: string; description: string }> | null;
}

export const createAccount = async (
  payload: CreateAccountPayload,
): Promise<CreateAccountResponse> => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/create-account`;

    const response = await fetchData<CreateAccountResponse>(endpoint, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response) {
      throw new Error("No response received from server");
    }

    if (!response.status) {
      throw new Error(response.message || "Account creation failed");
    }

    return response;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Account creation failed";

    if (/email address is already taken/i.test(message)) {
      throw new Error(
        "This email is already registered. Please use a different email or login.",
      );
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