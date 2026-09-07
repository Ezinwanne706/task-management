// src/actions/users/editUser.ts
"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

interface EditUserPayload {
  userId: string;
  firstName: string;
  lastName: string;
  phone: string;
}

interface EditUserResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: unknown;
}

export async function editUser(
  payload: EditUserPayload,
): Promise<EditUserResponse> {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      return {
        status: false,
        statusCode: 500,
        message: "Authentication API base URL is not configured",
      };
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return {
        status: false,
        statusCode: 401,
        message: "Authentication required. Please login again.",
      };
    }

    if (!payload.userId) {
      return {
        status: false,
        statusCode: 400,
        message: "User ID is required. Please logout and login again.",
      };
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/user/edit`;

    const requestBody = {
      userId: payload.userId,
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone,
    };

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const responseText = await response.text();

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        errorMessage = responseText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = JSON.parse(responseText);

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");

    return {
      status: true,
      statusCode: 200,
      message: "Profile updated successfully",
      data: data?.data || data,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to update profile";
    return {
      status: false,
      statusCode: 500,
      message,
    };
  }
}