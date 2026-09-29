// src/actions/analytics/getCompletionRates.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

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

export interface CompletionRatesResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: CompletionRatesData;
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

/* ------------------------------------------------------------------ */
/* Action                                                              */
/* ------------------------------------------------------------------ */

/**
 * Fetch task completion analytics.
 * GET /api/v1/analytics/completion-rates
 */
export async function getCompletionRates(
  params: GetCompletionRatesParams = {},
): Promise<{
  success: boolean;
  message: string;
  data?: CompletionRatesData;
}> {
  try {
    const token = Cookies.get("accessToken");
    const queryParams = new URLSearchParams();

    if (params.projectId) queryParams.append("projectId", params.projectId);
    if (params.organizationId)
      queryParams.append("organizationId", params.organizationId);
    if (params.assigneeId) queryParams.append("assigneeId", params.assigneeId);
    if (params.taskStatus) queryParams.append("taskStatus", params.taskStatus);
    if (params.taskPriority)
      queryParams.append("taskPriority", params.taskPriority);
    if (params.taskType) queryParams.append("taskType", params.taskType);
    if (params.createdBy) queryParams.append("createdBy", params.createdBy);
    if (params.startDate) queryParams.append("startDate", params.startDate);
    if (params.endDate) queryParams.append("endDate", params.endDate);
    if (params.groupBy) queryParams.append("groupBy", params.groupBy);
    if (params.topLimit !== undefined)
      queryParams.append("topLimit", String(params.topLimit));

    const BASE_URL =
      process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
      "https://protrack-reporting.staging.redpay.africa";

    const endpoint = `${BASE_URL.replace(
      /\/+$/,
      "",
    )}/api/v1/analytics/completion-rates?${queryParams.toString()}`;

    // console.log("🌐 Fetching completion rates:", endpoint);

    const result = await fetchData<CompletionRatesResponse>(endpoint, {
      method: "GET",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      // Analytics shouldn't get the auto "startDate=today" filter
      skipCurrentDayFilter: true,
    });

    // console.log("📡 Completion rates response:", result);

    if (!result) {
      return {
        success: false,
        message: "No response received from server",
      };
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
  } catch (error: any) {
    console.error("❌ Error fetching completion rates:", error);

    if (error?.message === "Unauthorized") {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
      };
    }

    return {
      success: false,
      message:
        error?.message || "Failed to fetch completion rates. Please try again.",
    };
  }
}
