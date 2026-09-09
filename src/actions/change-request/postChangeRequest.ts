// src/actions/change-request/postChangeRequest.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

interface RiskItem {
  id?: string;
  category: string;
  benefitOfChange: string;
}

export interface CreateChangeRequestPayload {
  projectId: string;
  typeOfChange: string;
  descOfPresent: string;
  justificationOfChange: string;
  assetToChange: string;
  newChangesRequired: string;
  benefitsOfChange: string;
  potentialRisk: string;
  impact: string;
  likelihoodOfRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  impactValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  mitigation: string;
  risks: RiskItem[];
  approvalLevel: string;
}

interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: unknown;
}

export async function createChangeRequest(
  payload: CreateChangeRequestPayload,
): Promise<{ success: boolean; message: string; data?: unknown }> {
  try {
    if (!payload.projectId) {
      return {
        success: false,
        message: "Project ID is required. Please select a valid project.",
      };
    }

    if (!payload.approvalLevel) {
      return {
        success: false,
        message:
          "Approval level is required. Please select a valid approval level.",
      };
    }

    const BASE_URL = process.env.NEXT_PUBLIC_TASKS_API_BASE_URL;
    if (!BASE_URL) {
      return {
        success: false,
        message:
          "Middleware API URL is not configured. Please contact support.",
      };
    }

    const token = Cookies.get("accessToken");
    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/change-requests`;

    const result = await fetchData<ApiResponse>(endpoint, {
      method: "POST",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess =
      result.status === true ||
      result.statusCode === 200 ||
      result.statusCode === 201;

    if (!isSuccess) {
      if (result.statusCode === 400) {
        if (result.message?.toLowerCase().includes("approval")) {
          return {
            success: false,
            message:
              "Invalid approval level. Please select a valid approval level.",
            data: result.data,
          };
        }
        if (result.message?.toLowerCase().includes("project")) {
          return {
            success: false,
            message: "Invalid project. Please select a valid project.",
            data: result.data,
          };
        }
      }
      if (result.statusCode === 404) {
        return {
          success: false,
          message: "Resource not found. Please check your selections.",
          data: result.data,
        };
      }
      return {
        success: false,
        message: result.message || "Failed to create change request",
        data: result.data,
      };
    }

    return {
      success: true,
      message: result.message || "Change request created successfully",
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
    if (/project not found/i.test(message)) {
      return {
        success: false,
        message: "Project not found. Please select a valid project.",
      };
    }
    if (/approval/i.test(message)) {
      return {
        success: false,
        message: "Approval level issue. Please select a valid approval level.",
      };
    }

    return {
      success: false,
      message: message || "Failed to create change request. Please try again.",
    };
  }
}
