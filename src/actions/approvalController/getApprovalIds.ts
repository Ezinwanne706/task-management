// src/actions/approvals/getApprovals.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

const BASE_URL = (
  process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || ""
).replace(/\/+$/, "");

export type ApprovalEntityType = "PROJECT" | "CHANGE_REQUEST" | "TASK";

export interface GetApprovalsParams {
  currentPage?: number;
  pageSize?: number;
  entityId?: string;
  entityType?: ApprovalEntityType;
  organizationId?: string;
  search?: string;
  isActive?: boolean;
  sortBy?: "createdAt" | "name" | "isActive";
  sortOrder?: "ASC" | "DESC";
  filters?: Record<string, string | boolean>;
}

export interface GetApprovalByEntityParams {
  entityId: string;
  filters?: Record<string, string | boolean>;
}

export interface ApprovalsListResult {
  success: boolean;
  message: string;
  data: unknown[];
  total: number;
}

interface ApprovalsApiResponse {
  status?: boolean;
  success?: boolean;
  message?: string;
  data?: {
    items?: unknown[];
    total?: number;
  } | unknown[];
}

function appendFilters(
  qs: URLSearchParams,
  filters?: Record<string, string | boolean>,
) {
  if (!filters) return;
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      qs.append(key, String(value));
    }
  });
}

function mapListResponse(
  response: ApprovalsApiResponse | null | undefined,
  fallbackMessage: string,
): ApprovalsListResult {
  const raw = response?.data;
  const items = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { items?: unknown[] })?.items)
      ? (raw as { items: unknown[] }).items
      : [];

  const total =
    !Array.isArray(raw) && typeof (raw as { total?: number })?.total === "number"
      ? (raw as { total: number }).total
      : items.length;

  return {
    success: Boolean(response?.status || response?.success),
    data: items,
    total,
    message: response?.message || fallbackMessage,
  };
}

function authHeaders(token?: string) {
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

/**
 * GET /api/v1/approvals/entity/:entityId
 */
export async function getApprovalEntityId(
  values: GetApprovalByEntityParams,
): Promise<ApprovalsListResult> {
  try {
    const token = Cookies.get("accessToken");
    const qs = new URLSearchParams();

    if (values.entityId) qs.append("entityId", values.entityId);
    appendFilters(qs, values.filters);

    const query = qs.toString();
    const url = `${BASE_URL}/api/v1/approvals/entity/${encodeURIComponent(values.entityId)}${query ? `?${query}` : ""}`;

    const response = await fetchData<ApprovalsApiResponse>(url, {
      method: "GET",
      headers: authHeaders(token),
      cache: "no-store",
    });

    return mapListResponse(response, "Approval entity fetched successfully");
  } catch (error: unknown) {
    console.error("getApprovalEntityId error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      message:
        error instanceof Error
          ? error.message
          : "Failed to fetch approval by entity",
    };
  }
}

/**
 * GET /api/v1/approvals
 */
export async function getApprovals(
  values: GetApprovalsParams = {},
): Promise<ApprovalsListResult> {
  try {
    const token = Cookies.get("accessToken");
    const qs = new URLSearchParams();

    qs.append("currentPage", String(values.currentPage ?? 1));
    qs.append("pageSize", String(values.pageSize ?? 10));

    if (values.organizationId) qs.append("organizationId", values.organizationId);
    if (values.entityId) qs.append("entityId", values.entityId);
    if (values.entityType) qs.append("entityType", values.entityType);
    if (values.search) qs.append("search", values.search);
    if (values.sortBy) qs.append("sortBy", values.sortBy);
    if (values.sortOrder) qs.append("sortOrder", values.sortOrder);
    if (values.isActive !== undefined) {
      qs.append("isActive", String(values.isActive));
    }

    appendFilters(qs, values.filters);

    const url = `${BASE_URL}/api/v1/approvals?${qs.toString()}`;

    const response = await fetchData<ApprovalsApiResponse>(url, {
      method: "GET",
      headers: authHeaders(token),
      cache: "no-store",
    });

    return mapListResponse(response, "Approvals fetched successfully");
  } catch (error: unknown) {
    console.error("getApprovals error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      message:
        error instanceof Error ? error.message : "Failed to fetch approvals",
    };
  }
}