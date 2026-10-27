// src/actions/analytics/getCompletionRates.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";
import {
  buildQuery,
  getReportingBaseUrl,
  type AnalyticsResult,
  type ApiEnvelope,
} from "./types";

export interface CompletionRateOverview {
  totalTasks: number;
  totalCompleted: number;
  totalPending: number;
  totalOverdue: number;
  completionRate: number;
}

export interface DeadlineBreakdown {
  beforeDeadline: number;
  onDeadline: number;
  afterDeadline: number;
  noDeadline: number;
  beforeDeadlineRate: number;
  onDeadlineRate: number;
  afterDeadlineRate: number;
}

export interface TimingStats {
  avgCompletionHours: number;
  medianCompletionHours: number;
  minCompletionHours: number;
  maxCompletionHours: number;
  avgHoursVsDeadline: number;
}

export interface TrendPoint {
  period: string;
  completed: number;
  beforeDeadline: number;
  onDeadline: number;
  afterDeadline: number;
}

export interface StatusBucket {
  key: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface PriorityBucket {
  key: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface TypeBucket {
  key: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface ProjectBucket {
  key: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface TopPerformer {
  userId: string;
  completed: number;
  onTime: number;
  late: number;
  onTimeRate: number;
}

export interface CompletionRatesData {
  overview: CompletionRateOverview;
  deadlineBreakdown: DeadlineBreakdown;
  timingStats: TimingStats;
  trend: TrendPoint[];
  byStatus: StatusBucket[];
  byPriority: PriorityBucket[];
  byType: TypeBucket[];
  byProject: ProjectBucket[];
  topPerformers: TopPerformer[];
}

export interface GetCompletionRatesParams {
  projectId?: string;
  organizationId?: string;
  assigneeId?: string;
  taskStatus?: "TO_DO" | "IN_PROGRESS" | "COMPLETED";
  taskPriority?: "LOW" | "MEDIUM" | "HIGH";
  taskType?: "PERSONAL" | "PROJECT";
  createdBy?: string;
  startDate?: string;
  endDate?: string;
  groupBy?: "day" | "week" | "month" | "quarter" | "year";
  topLimit?: number;
}

/**
 * GET /api/v1/analytics/completion-rates
 */
export async function getCompletionRates(
  params: GetCompletionRatesParams = {},
): Promise<AnalyticsResult<CompletionRatesData>> {
  try {
    const token = Cookies.get("accessToken");
    const query = buildQuery(params as Record<string, unknown>);
    const endpoint = `${getReportingBaseUrl()}/api/v1/analytics/completion-rates${query ? `?${query}` : ""}`;

    const result = await fetchData<ApiEnvelope<CompletionRatesData>>(endpoint, {
      method: "GET",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      skipCurrentDayFilter: true,
    });

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess = result.status === true || result.statusCode === 200;
    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch completion rates",
      };
    }

    return {
      success: true,
      message: result.message || "Completion rates fetched successfully",
      data: result.data,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch completion rates";

    if (message === "Unauthorized") {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
      };
    }

    return { success: false, message };
  }
}