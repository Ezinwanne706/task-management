// src/actions/change-request/deleteChangeRequest.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: unknown;
}

export async function deleteChangeRequest(
  id: string,
): Promise<{ success: boolean; message: string; data?: unknown }> {
  try {
    if (!id) {
      return { success: false, message: "Change request ID is required" };
    }

    const BASE_URL = process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL;
    if (!BASE_URL) {
      return {
        success: false,
        message: "Middleware API URL is not configured. Please contact support.",
      };
    }

    const token = Cookies.get("accessToken");
    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/change-requests/${id}`;

    const result = await fetchData<ApiResponse>(endpoint, {
      method: "DELETE",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess =
      result.status === true ||
      result.statusCode === 200 ||
      result.statusCode === 204;

    if (!isSuccess) {
      if (result.statusCode === 404) {
        return {
          success: false,
          message: "Change request not found",
          data: result.data,
        };
      }
      return {
        success: false,
        message: result.message || "Failed to delete change request",
        data: result.data,
      };
    }

    return {
      success: true,
      message: result.message || "Change request deleted successfully",
      data: result.data,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Unauthorized") {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
      };
    }
    return {
      success: false,
      message: message || "Failed to delete change request. Please try again.",
    };
  }
}