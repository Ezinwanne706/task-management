// src/actions/approvals/getApprovalGroups.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import {
  appendFilters,
  authHeaders,
  listError,
  mapList,
  reportingBaseUrl,
  type ApiEnvelope,
  type ListResult,
} from "./helpers";

export interface ListQueryParams {
  currentPage?: number;
  pageSize?: number;
  organizationId?: string;
  search?: string;
  isActive?: boolean;
  sortBy?: "createdAt" | "name" | "isActive";
  sortOrder?: "ASC" | "DESC";
  filters?: Record<string, string | boolean>;
}

export interface ByIdParams {
  id: string;
  filters?: Record<string, string | boolean>;
}

export interface ByOrgParams {
  organizationId: string;
  filters?: Record<string, string | boolean>;
}

async function getList(
  path: string,
  qs: URLSearchParams,
  successMessage: string,
  errorMessage: string,
): Promise<ListResult> {
  try {
    const query = qs.toString();
    const url = `${reportingBaseUrl()}${path}${query ? `?${query}` : ""}`;
    const response = await fetchData<ApiEnvelope>(url, {
      method: "GET",
      headers: authHeaders(),
      cache: "no-store",
    });
    return mapList(response, successMessage);
  } catch (error: unknown) {
    console.error(errorMessage, error);
    return listError(error, errorMessage);
  }
}

export async function getApprovalGroupsAction(
  values: ListQueryParams = {},
): Promise<ListResult> {
  const qs = new URLSearchParams();
  qs.append("currentPage", String(values.currentPage ?? 1));
  qs.append("pageSize", String(values.pageSize ?? 10));
  if (values.organizationId) qs.append("organizationId", values.organizationId);
  if (values.search) qs.append("search", values.search);
  if (values.sortBy) qs.append("sortBy", values.sortBy);
  if (values.sortOrder) qs.append("sortOrder", values.sortOrder);
  if (values.isActive !== undefined)
    qs.append("isActive", String(values.isActive));
  appendFilters(qs, values.filters);

  return getList(
    "/api/v1/approval-groups",
    qs,
    "Approval groups fetched successfully",
    "Failed to fetch approval groups",
  );
}

export async function getApprovalGroupsByOrgAction(
  values: ByOrgParams,
): Promise<ListResult> {
  const qs = new URLSearchParams();
  if (values.organizationId) qs.append("organizationId", values.organizationId);
  appendFilters(qs, values.filters);

  return getList(
    `/api/v1/approval-groups/organization/${encodeURIComponent(values.organizationId)}`,
    qs,
    "Approval groups fetched successfully",
    "Failed to fetch approval groups by organization",
  );
}

export async function getApprovalGroupsbyIdAction(
  values: ByIdParams,
): Promise<ListResult> {
  const qs = new URLSearchParams();
  if (values.id) qs.append("id", values.id);
  appendFilters(qs, values.filters);

  return getList(
    `/api/v1/approval-groups/${encodeURIComponent(values.id)}`,
    qs,
    "Approval group fetched successfully",
    "Failed to fetch approval group",
  );
}

export async function getApprovalGroupsUsersAction(
  values: ByIdParams,
): Promise<ListResult> {
  const qs = new URLSearchParams();
  if (values.id) qs.append("id", values.id);
  appendFilters(qs, values.filters);

  return getList(
    `/api/v1/approval-groups/${encodeURIComponent(values.id)}/users`,
    qs,
    "Approval group users fetched successfully",
    "Failed to fetch approval group users",
  );
}

export async function getApprovalLevelsAction(
  values: ListQueryParams = {},
): Promise<ListResult> {
  const qs = new URLSearchParams();
  qs.append("currentPage", String(values.currentPage ?? 1));
  qs.append("pageSize", String(values.pageSize ?? 10));
  if (values.organizationId) qs.append("organizationId", values.organizationId);
  if (values.search) qs.append("search", values.search);
  if (values.sortBy) qs.append("sortBy", values.sortBy);
  if (values.sortOrder) qs.append("sortOrder", values.sortOrder);
  if (values.isActive !== undefined)
    qs.append("isActive", String(values.isActive));
  appendFilters(qs, values.filters);

  return getList(
    "/api/v1/approval-levels",
    qs,
    "Approval levels fetched successfully",
    "Failed to fetch approval levels",
  );
}

export async function getApprovalLevelByOrgAction(
  values: ByOrgParams,
): Promise<ListResult> {
  const qs = new URLSearchParams();
  if (values.organizationId) qs.append("organizationId", values.organizationId);
  appendFilters(qs, values.filters);

  return getList(
    `/api/v1/approval-levels/organization/${encodeURIComponent(values.organizationId)}`,
    qs,
    "Approval levels fetched successfully",
    "Failed to fetch approval levels by organization",
  );
}

export async function getApprovalLevelsbyIdAction(
  values: ByIdParams,
): Promise<ListResult> {
  const qs = new URLSearchParams();
  if (values.id) qs.append("id", values.id);
  appendFilters(qs, values.filters);

  return getList(
    `/api/v1/approval-levels/${encodeURIComponent(values.id)}`,
    qs,
    "Approval level fetched successfully",
    "Failed to fetch approval level",
  );
}
