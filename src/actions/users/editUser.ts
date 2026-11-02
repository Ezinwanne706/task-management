// src/actions/users/editUser.ts
"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

interface EditUserPayload {
  firstName: string;
  lastName: string;
  phone?: string;
  userId?: string;
}

interface EditUserResponse {
  status: boolean;
  statusCode: number;
  message: string;
  data?: unknown;
}

interface JwtPayload {
  userId?: string;
  sub?: string;
  id?: string;
  [key: string]: unknown;
}

function decodeJwt(token: string): JwtPayload | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const json = Buffer.from(
      part.replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    ).toString("utf8");
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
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

    const claims = decodeJwt(token);
    const userId =
      (payload.userId || "").trim() ||
      String(claims?.userId || "").trim() ||
      String(claims?.sub || "").trim() ||
      String(claims?.id || "").trim();

    if (!userId) {
      return {
        status: false,
        statusCode: 400,
        message: "User ID is required. Please logout and login again.",
      };
    }

    // Swagger: userId is a query parameter only
    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/user/edit?userId=${encodeURIComponent(userId)}`;

    // Swagger body: firstName, lastName, phone only
    const requestBody = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      phone: payload.phone || "",
    };

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        accept: "text/plain",
      },
      body: JSON.stringify(requestBody),
    });

    const responseText = await response.text();

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      try {
        const errorData = JSON.parse(responseText);
        errorMessage =
          errorData.message ||
          errorData.error ||
          errorData.title ||
          errorMessage;
      } catch {
        errorMessage = responseText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    let data: unknown = null;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard");

    return {
      status: true,
      statusCode: 200,
      message: "Profile updated successfully",
      data: (data as any)?.data || data,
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
