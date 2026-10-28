// src/actions/analytics/types.ts

export type TimeRange =
  | "today"
  | "yesterday"
  | "last7days"
  | "last30days"
  | "last90days"
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "thisQuarter"
  | "thisYear"
  | "custom";

export type GroupBy = "day" | "week" | "month" | "quarter" | "year";

export interface AnalyticsQueryParams {
  timeRange?: TimeRange;
  startDate?: string;
  endDate?: string;
  groupBy?: GroupBy;
  organizationId?: string;
  departmentId?: string;
  projectId?: string;
  userId?: string;
  topLimit?: number;
  assigneeId?: string;
  priority?: string;
  includeComparison?: boolean;
  compareWith?: string;
  aggregationType?: string;
}

export interface AnalyticsResult<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface ApiEnvelope<T = unknown> {
  status?: boolean;
  statusCode?: number;
  message?: string;
  data?: T;
}

export function buildQuery(params: Record<string, unknown>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qs.append(key, String(value));
    }
  });
  return qs.toString();
}

export function getReportingBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
    "https://protrack-reporting.staging.redpay.africa"
  ).replace(/\/+$/, "");
}