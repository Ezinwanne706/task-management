// src/actions/analytics/getDashboard.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";
import {
  buildQuery,
  getReportingBaseUrl,
  type AnalyticsQueryParams,
  type AnalyticsResult,
  type ApiEnvelope,
} from "./types";

/**
 * GET /api/v1/analytics/dashboard
 */
export async function getDashboard(
  params: AnalyticsQueryParams = {},
): Promise<AnalyticsResult> {
  try {
    const token = Cookies.get("accessToken");
    const query = buildQuery(params as Record<string, unknown>);
    const endpoint = `${getReportingBaseUrl()}/api/v1/analytics/dashboard${query ? `?${query}` : ""}`;

    const response = await fetchData<ApiEnvelope>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    return {
      success: Boolean(response?.status),
      data: response?.data,
      message: response?.message || "Dashboard fetched successfully",
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch dashboard";
    return { success: false, message };
  }
}