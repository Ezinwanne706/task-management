// src/actions/change-request/submitChangeRequestCompletion.ts
"use client";

import Cookies from "js-cookie";

export interface ChangeRequestCompletionPayload {
  workAllocationAndTrainingRequired: string;
  controlsRequiredDuringExecution: string;
  responsibility: string;
  dateCompleted: string; // YYYY-MM-DD
  challengesAndLessonsLearnt: string;
  effectivenessOfChange: string;
}

export interface ChangeRequestCompletionResult {
  success: boolean;
  message: string;
  data?: any;
}

/**
 * Submit / update change-request completion (feedback).
 * Uses TASK MIDDLEWARE only — reporting returns 404 for /completion.
 *
 * PUT {MIDDLEWARE}/api/v1/change-requests/:id/completion
 */
export async function submitChangeRequestCompletion(
  changeRequestId: string,
  payload: ChangeRequestCompletionPayload,
): Promise<ChangeRequestCompletionResult> {
  try {
    if (!changeRequestId?.trim()) {
      return {
        success: false,
        message: "Change request ID is required",
      };
    }

    const token = Cookies.get("accessToken");
    if (!token) {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
      };
    }

    // Must be middleware — do NOT fall back to reporting (404 on /completion)
    const BASE_URL = (
      process.env.NEXT_PUBLIC_TASKS_API_BASE_URL || ""
    ).replace(/\/+$/, "");

    if (!BASE_URL) {
      return {
        success: false,
        message:
          "Middleware API URL is not configured (NEXT_PUBLIC_TASKS_API_BASE_URL).",
      };
    }

    const endpoint = `${BASE_URL}/api/v1/change-requests/${encodeURIComponent(
      changeRequestId.trim(),
    )}/completion`;

    // Names reporting/middleware have used in responses
    const body = {
      workAllocationAndTrainingRequired:
        payload.workAllocationAndTrainingRequired || "",
      workAllocationTrainingRequired:
        payload.workAllocationAndTrainingRequired || "",
      controlsRequiredDuringExecution:
        payload.controlsRequiredDuringExecution || "",
      responsibility: payload.responsibility || "",
      dateCompleted: payload.dateCompleted || "",
      challengesAndLessonsLearnt: payload.challengesAndLessonsLearnt || "",
      challengesLessonsLearnt: payload.challengesAndLessonsLearnt || "",
      effectivenessOfChange: payload.effectivenessOfChange || "",
    };

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      // Helpful message when route is missing on the wrong host
      if (response.status === 404) {
        return {
          success: false,
          message:
            data?.message ||
            "Completion endpoint not found. Confirm middleware URL and that PUT /change-requests/:id/completion exists.",
          data,
        };
      }

      return {
        success: false,
        message:
          data?.message ||
          `Failed to submit feedback (Status: ${response.status})`,
        data,
      };
    }

    const ok =
      data?.status === true ||
      data?.statusCode === 200 ||
      response.status === 200 ||
      response.status === 201;

    return {
      success: ok,
      message:
        data?.message ||
        (ok
          ? "Change request completion details updated successfully"
          : "Failed to update completion details"),
      data: data?.data ?? data,
    };
  } catch (error: any) {
    if (error?.message === "Unauthorized") {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
      };
    }
    return {
      success: false,
      message: error?.message || "Failed to submit feedback. Please try again.",
    };
  }
}