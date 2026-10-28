// src/actions/approvals/approvalActions.ts
import { fetchData } from "@/utils/fetchData";
import { ApiResponse } from "@/utils/types";

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL?.replace(
  /\/+$/,
  "",
);

export interface ApprovalDecisionPayload {
  reasonNote: string;
  otp?: string;
}

/** @deprecated Use ApprovalDecisionPayload */
export type DeclinePayload = ApprovalDecisionPayload;
/** @deprecated Use ApprovalDecisionPayload */
export type ApprovePayload = ApprovalDecisionPayload;

function toErrorResponse(error: unknown, fallback: string): ApiResponse<null> {
  const err = error as { statusCode?: number; message?: string };
  return {
    status: false,
    statusCode: err?.statusCode || 500,
    message: err?.message || fallback,
    data: null,
  };
}

export async function declineAction(
  approvalId: string,
  payload: ApprovalDecisionPayload,
): Promise<ApiResponse<unknown>> {
  try {
    if (!BASE_URL) {
      return {
        status: false,
        statusCode: 500,
        message: "Middleware API base URL is not configured",
        data: null,
      };
    }

    const result = await fetchData<ApiResponse<unknown>>(
      `${BASE_URL}/api/v1/approvals/${approvalId}/decline`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    if (!result) {
      return {
        status: false,
        statusCode: 500,
        message: "No response received from server",
        data: null,
      };
    }

    return result;
  } catch (error: unknown) {
    console.error("declineAction error:", error);
    return toErrorResponse(
      error,
      "An unexpected error occurred while declining the approval.",
    );
  }
}

export async function approveAction(
  approvalId: string,
  payload: ApprovalDecisionPayload,
): Promise<ApiResponse<unknown>> {
  try {
    if (!BASE_URL) {
      return {
        status: false,
        statusCode: 500,
        message: "Middleware API base URL is not configured",
        data: null,
      };
    }

    const result = await fetchData<ApiResponse<unknown>>(
      `${BASE_URL}/api/v1/approvals/${approvalId}/approve`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );

    if (!result) {
      return {
        status: false,
        statusCode: 500,
        message: "No response received from server",
        data: null,
      };
    }

    return result;
  } catch (error: unknown) {
    console.error("approveAction error:", error);
    return toErrorResponse(
      error,
      "An unexpected error occurred while approving.",
    );
  }
}