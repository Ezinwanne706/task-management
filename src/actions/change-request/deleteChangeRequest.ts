// src/actions/change-request/deleteChangeRequest.ts
"use client";

import Cookies from "js-cookie";

export async function deleteChangeRequest(
  id: string,
): Promise<{ success: boolean; message: string; data?: unknown }> {
  try {
    if (!id) {
      return { success: false, message: "Change request ID is required" };
    }

    const token = Cookies.get("accessToken");
    const baseUrl = process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL;

    if (!baseUrl) {
      return {
        success: false,
        message: "API URL is not configured. Please contact support.",
      };
    }

    const fullUrl = `${baseUrl.replace(/\/+$/, "")}/api/v1/change-requests/${id}`;

    const response = await fetch(fullUrl, {
      method: "DELETE",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    let result: { message?: string; data?: unknown } = {};
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/json")) {
      result = await response.json();
    } else {
      const text = await response.text();
      try {
        result = JSON.parse(text);
      } catch {
        result = { message: text || "No response body" };
      }
    }

    if (response.ok) {
      return {
        success: true,
        message: result?.message || "Change request deleted successfully",
        data: result?.data,
      };
    }

    if (response.status === 404) {
      return {
        success: false,
        message: "Change request not found. It may have already been deleted.",
        data: result,
      };
    }
    if (response.status === 403) {
      return {
        success: false,
        message: "You do not have permission to delete this change request.",
        data: result,
      };
    }
    if (response.status === 401) {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
        data: result,
      };
    }

    return {
      success: false,
      message:
        result?.message ||
        `Failed to delete change request (Status: ${response.status})`,
      data: result,
    };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";

    if (/failed to fetch|networkerror/i.test(message)) {
      return {
        success: false,
        message: "Network error. Please check your connection and try again.",
      };
    }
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