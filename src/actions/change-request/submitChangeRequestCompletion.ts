// src/actions/change-request/submitChangeRequestCompletion.ts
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

    const BASE_URL =
      process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL ||
      process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
      "https://tasktracker-middleware-service.staging.redpay.africa";

    const endpoint = `${BASE_URL.replace(/\/$/, "")}/api/v1/change-requests/${encodeURIComponent(changeRequestId)}/completion`;

    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        workAllocationAndTrainingRequired:
          payload.workAllocationAndTrainingRequired || "",
        controlsRequiredDuringExecution:
          payload.controlsRequiredDuringExecution || "",
        responsibility: payload.responsibility || "",
        dateCompleted: payload.dateCompleted || "",
        challengesAndLessonsLearnt: payload.challengesAndLessonsLearnt || "",
        effectivenessOfChange: payload.effectivenessOfChange || "",
      }),
    });

    const text = await response.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      return {
        success: false,
        message:
          data?.message ||
          `Failed to submit feedback (Status: ${response.status})`,
        data,
      };
    }

    const ok = data?.status === true || response.status === 200;
    return {
      success: ok,
      message:
        data?.message ||
        (ok
          ? "Change request completion details updated successfully"
          : "Failed to update completion details"),
      data: data?.data,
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