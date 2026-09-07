// src/actions/change-request/getRisks.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export interface RiskItem {
  id: string;
  category: string;
  benefitOfChange: string;
  changeRequestId: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  status: string | null;
}

export interface RisksResponse {
  items: RiskItem[];
  stats: {
    total: number;
    byChangeRequest: Record<string, number>;
    byCategory: Record<string, number>;
  };
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface SingleRiskResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: RiskItem;
}

export interface RisksListResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: RisksResponse | RiskItem[];
}

export interface GetRisksParams {
  currentPage?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "DESC" | "ASC";
}

function getReportingBaseUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
  return base ? base.replace(/\/+$/, "") : null;
}

function authHeaders(token?: string): HeadersInit {
  return {
    accept: "*/*",
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function getRisks(
  params: GetRisksParams = {},
): Promise<{ success: boolean; message: string; data?: RisksResponse }> {
  try {
    const BASE_URL = getReportingBaseUrl();
    if (!BASE_URL) {
      return {
        success: false,
        message: "Reporting API base URL is not configured.",
      };
    }

    const token = Cookies.get("accessToken");
    const queryParams = new URLSearchParams();
    if (params.currentPage) queryParams.append("currentPage", String(params.currentPage));
    if (params.pageSize) queryParams.append("pageSize", String(params.pageSize));
    if (params.sortBy) queryParams.append("sortBy", params.sortBy);
    if (params.sortOrder) queryParams.append("sortOrder", params.sortOrder);

    const endpoint = `${BASE_URL}/api/v1/risks?${queryParams.toString()}`;

    const result = await fetchData<RisksListResponse>(endpoint, {
      method: "GET",
      headers: authHeaders(token),
      cache: "no-store",
    });

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess = result.status === true || result.statusCode === 200;
    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch risks",
      };
    }

    let data: RisksResponse;
    if (Array.isArray(result.data)) {
      data = {
        items: result.data,
        stats: {
          total: result.data.length,
          byChangeRequest: {},
          byCategory: {},
        },
        total: result.data.length,
        totalPages: 1,
        currentPage: 1,
        pageSize: result.data.length,
      };
    } else {
      data = result.data as RisksResponse;
    }

    return {
      success: true,
      message: result.message || "Risks fetched successfully",
      data,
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
      message: message || "Failed to fetch risks. Please try again.",
    };
  }
}

export async function getRiskById(
  id: string,
): Promise<{ success: boolean; message: string; data?: RiskItem }> {
  try {
    if (!id) {
      return { success: false, message: "Risk ID is required" };
    }

    const BASE_URL = getReportingBaseUrl();
    if (!BASE_URL) {
      return {
        success: false,
        message: "Reporting API base URL is not configured.",
      };
    }

    const token = Cookies.get("accessToken");
    const result = await fetchData<SingleRiskResponse>(
      `${BASE_URL}/api/v1/risks/${id}`,
      {
        method: "GET",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      },
    );

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess = result.status === true || result.statusCode === 200;
    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch risk",
      };
    }

    return {
      success: true,
      message: result.message || "Risk fetched successfully",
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
      message: message || "Failed to fetch risk. Please try again.",
    };
  }
}

export async function getRisksByChangeRequest(
  changeRequestId: string,
): Promise<{ success: boolean; message: string; data?: RiskItem[] }> {
  try {
    if (!changeRequestId) {
      return { success: false, message: "Change request ID is required" };
    }

    const BASE_URL = getReportingBaseUrl();
    if (!BASE_URL) {
      return {
        success: false,
        message: "Reporting API base URL is not configured.",
      };
    }

    const token = Cookies.get("accessToken");
    const result = await fetchData<RisksListResponse>(
      `${BASE_URL}/api/v1/risks/change-request/${changeRequestId}`,
      {
        method: "GET",
        headers: authHeaders(token),
        cache: "no-store",
      },
    );

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess = result.status === true || result.statusCode === 200;
    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch risks",
      };
    }

    const data = Array.isArray(result.data) ? result.data : [];

    return {
      success: true,
      message: result.message || "Risks fetched successfully",
      data,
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
      message: message || "Failed to fetch risks. Please try again.",
    };
  }
}

export async function getRisksByCategory(
  category: string,
): Promise<{ success: boolean; message: string; data?: RiskItem[] }> {
  try {
    if (!category) {
      return { success: false, message: "Category is required" };
    }

    const BASE_URL = getReportingBaseUrl();
    if (!BASE_URL) {
      return {
        success: false,
        message: "Reporting API base URL is not configured.",
      };
    }

    const token = Cookies.get("accessToken");
    const result = await fetchData<RisksListResponse>(
      `${BASE_URL}/api/v1/risks/category/${encodeURIComponent(category)}`,
      {
        method: "GET",
        headers: authHeaders(token),
        cache: "no-store",
      },
    );

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess = result.status === true || result.statusCode === 200;
    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch risks",
      };
    }

    const data = Array.isArray(result.data) ? result.data : [];

    return {
      success: true,
      message: result.message || "Risks fetched successfully",
      data,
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
      message: message || "Failed to fetch risks. Please try again.",
    };
  }
}