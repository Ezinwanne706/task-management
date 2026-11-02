// src/actions/change-request/getChangeRequests.ts
"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";
import { getUsersAction } from "@/actions/users/getAllUsers";

export interface ChangeRequestRisk {
  id?: string;
  category: string;
  benefitOfChange: string;
}

export interface ChangeRequestItem {
  id: string;
  projectId: string;
  projectName?: string;
  approvalLevelId?: string;
  typeOfChange: string;
  descOfPresentSituation?: string;
  descOfPresent?: string;
  justificationOfChange?: string;
  justOfChange?: string;
  systemOrAssetToChange?: string;
  assetToChange?: string;
  detailsOfNewChangesRequired?: string;
  newChangesRequired?: string;
  benefitOfChange?: string;
  benefitsOfChange?: string;
  potentialRisk: string;
  impact: string;
  likelihoodOfRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  impactValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  mitigation: string;
  approvalLevel?: string;
  approvalStatus: "PENDING" | "APPROVED" | "DECLINED" | "DRAFT";
  approvedBy?: string | null;
  approvedAt?: string | null;
  declinedBy?: string | null;
  declinedAt?: string | null;
  declineReason?: string | null;
  createdBy?: string;
  createdByName?: string;
  createdByAvatar?: string;
  modifiedBy?: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  status?: string | null;
  risks: ChangeRequestRisk[];
}

export interface ChangeRequestStats {
  total: number;
  byApprovalStatus?: Record<string, number>;
  byLikelihood?: Record<string, number>;
  byImpact?: Record<string, number>;
  byProject?: Record<string, number>;
}

export interface ChangeRequestResponse {
  items: ChangeRequestItem[];
  stats: ChangeRequestStats;
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: unknown;
}

export interface GetChangeRequestsParams {
  currentPage?: number;
  pageSize?: number;
  projectId?: string;
  approvalLevelId?: string;
  approvalStatus?: "PENDING" | "APPROVED" | "DECLINED";
  likelihoodOfRisk?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  impactValue?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskValue?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  search?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: "likelihoodOfRisk" | "createdAt" | "approvalStatus" | "typeofChange";
  sortOrder?: "DESC" | "ASC";
  organizationId?: string;
}

function getReportingBaseUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
  return base ? base.replace(/\/+$/, "") : null;
}

function extractUsersArray(usersRes: unknown): unknown[] {
  if (!usersRes || typeof usersRes !== "object") return [];
  const res = usersRes as Record<string, unknown>;
  const data = res.data;

  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    if (Array.isArray(d.users)) return d.users;
    if (Array.isArray(d.items)) return d.items;
    if (Array.isArray(d.data)) return d.data;
    if (Array.isArray(d.content)) return d.content;
  }
  if (Array.isArray(res.users)) return res.users;
  if (Array.isArray(res.items)) return res.items;
  return [];
}

function buildDisplayName(user: Record<string, unknown>): string {
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
  return (
    fullName ||
    String(user.fullName || user.name || user.username || user.email || "") ||
    "Unknown User"
  );
}

function buildAvatar(
  user: Record<string, unknown>,
  displayName: string,
): string {
  const source = String(user.firstName || user.name || displayName || "U");
  return source.charAt(0).toUpperCase();
}

async function loadUserMap(
  organizationId: string,
): Promise<Record<string, { name: string; avatar: string }>> {
  const userMap: Record<string, { name: string; avatar: string }> = {};

  for (const page of [1, 2]) {
    try {
      const usersRes = await getUsersAction({
        organizationId,
        pageSize: 100,
        currentPage: page,
      } as Parameters<typeof getUsersAction>[0]);

      const usersArray = extractUsersArray(usersRes);

      usersArray.forEach((raw) => {
        const user = raw as Record<string, unknown>;
        const ids = [user.id, user.userId, user._id].filter(Boolean);
        const displayName = buildDisplayName(user);
        const avatar = buildAvatar(user, displayName);
        ids.forEach((id) => {
          userMap[String(id)] = { name: displayName, avatar };
        });
      });

      if (usersArray.length < 100) break;
    } catch {
      break;
    }
  }

  return userMap;
}

/** Normalize whatever shape reporting returns into a stable list payload */
function normalizeListPayload(
  raw: unknown,
  fallbackPage: number,
  fallbackSize: number,
): ChangeRequestResponse {
  if (!raw) {
    return {
      items: [],
      stats: { total: 0 },
      total: 0,
      totalPages: 1,
      currentPage: fallbackPage,
      pageSize: fallbackSize,
    };
  }

  // data is already an array
  if (Array.isArray(raw)) {
    return {
      items: raw as ChangeRequestItem[],
      stats: { total: raw.length },
      total: raw.length,
      totalPages: 1,
      currentPage: fallbackPage,
      pageSize: fallbackSize,
    };
  }

  const d = raw as Record<string, unknown>;

  const items = (
    Array.isArray(d.items)
      ? d.items
      : Array.isArray(d.changeRequests)
        ? d.changeRequests
        : Array.isArray(d.data)
          ? d.data
          : Array.isArray(d.content)
            ? d.content
            : Array.isArray(d.results)
              ? d.results
              : []
  ) as ChangeRequestItem[];

  const total =
    typeof d.total === "number"
      ? d.total
      : typeof d.totalItems === "number"
        ? d.totalItems
        : typeof d.totalCount === "number"
          ? d.totalCount
          : items.length;

  const pageSize = typeof d.pageSize === "number" ? d.pageSize : fallbackSize;
  const currentPage =
    typeof d.currentPage === "number" ? d.currentPage : fallbackPage;
  const totalPages =
    typeof d.totalPages === "number"
      ? d.totalPages
      : Math.max(1, Math.ceil(total / (pageSize || 1)));

  const stats =
    d.stats && typeof d.stats === "object"
      ? (d.stats as ChangeRequestStats)
      : { total };

  return {
    items,
    stats,
    total,
    totalPages,
    currentPage,
    pageSize,
  };
}

export async function getChangeRequests(
  params: GetChangeRequestsParams = {},
): Promise<{
  success: boolean;
  message: string;
  data?: ChangeRequestResponse;
}> {
  try {
    const token = Cookies.get("accessToken");
    const organizationId =
      params.organizationId || Cookies.get("organizationId") || undefined;

    const currentPage = params.currentPage ?? 1;
    const pageSize = Math.min(params.pageSize ?? 50, 100);

    const queryParams = new URLSearchParams();
    queryParams.set("currentPage", String(currentPage));
    queryParams.set("pageSize", String(pageSize));

    if (organizationId) queryParams.set("organizationId", organizationId);
    if (params.projectId) queryParams.set("projectId", params.projectId);
    if (params.approvalLevelId)
      queryParams.set("approvalLevelId", params.approvalLevelId);
    if (params.approvalStatus)
      queryParams.set("approvalStatus", params.approvalStatus);
    if (params.likelihoodOfRisk)
      queryParams.set("likelihoodOfRisk", params.likelihoodOfRisk);
    if (params.impactValue) queryParams.set("impactValue", params.impactValue);
    if (params.riskValue) queryParams.set("riskValue", params.riskValue);
    if (params.search) queryParams.set("search", params.search);
    if (params.fromDate) queryParams.set("fromDate", params.fromDate);
    if (params.toDate) queryParams.set("toDate", params.toDate);
    if (params.sortBy) queryParams.set("sortBy", params.sortBy);
    if (params.sortOrder) queryParams.set("sortOrder", params.sortOrder);

    const BASE_URL = getReportingBaseUrl();
    if (!BASE_URL) {
      return {
        success: false,
        message: "Reporting API base URL is not configured.",
      };
    }

    const endpoint = `${BASE_URL}/api/v1/change-requests?${queryParams.toString()}`;

    const result = await fetchData<ApiResponse>(endpoint, {
      method: "GET",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
      skipCurrentDayFilter: true,
    });

    if (!result) {
      return { success: false, message: "No response received from server" };
    }

    const isSuccess = result.status === true || result.statusCode === 200;
    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch change requests",
      };
    }

    let normalized = normalizeListPayload(result.data, currentPage, pageSize);

    if (normalized.items.length > 0) {
      normalized = {
        ...normalized,
        items: await enrichChangeRequests(
          normalized.items,
          token,
          organizationId,
        ),
      };
    }

    return {
      success: true,
      message: result.message || "Change requests fetched successfully",
      data: normalized,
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
      message: message || "Failed to fetch change requests. Please try again.",
    };
  }
}

async function enrichChangeRequests(
  items: ChangeRequestItem[],
  token?: string,
  organizationId?: string,
): Promise<ChangeRequestItem[]> {
  if (!items?.length) return items;

  const BASE_URL = getReportingBaseUrl();
  const projectIds = [
    ...new Set(items.map((item) => item.projectId).filter(Boolean)),
  ];
  let projectMap: Record<string, string> = {};

  if (BASE_URL && projectIds.length > 0 && token) {
    try {
      const projectResults = await Promise.all(
        projectIds.map(async (projectId) => {
          try {
            const response = await fetch(
              `${BASE_URL}/api/v1/projects/${projectId}`,
              {
                method: "GET",
                headers: {
                  accept: "*/*",
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
              },
            );
            if (response.ok) {
              const data = await response.json();
              return {
                id: projectId,
                name: data?.data?.name || data?.data?.title || projectId,
              };
            }
            return { id: projectId, name: projectId };
          } catch {
            return { id: projectId, name: projectId };
          }
        }),
      );

      projectMap = projectResults.reduce(
        (acc, curr) => {
          acc[curr.id] = curr.name;
          return acc;
        },
        {} as Record<string, string>,
      );
    } catch {
      // best-effort
    }
  }

  let userMap: Record<string, { name: string; avatar: string }> = {};
  const orgId = organizationId || Cookies.get("organizationId");
  if (orgId) {
    try {
      userMap = await loadUserMap(orgId);
    } catch {
      // best-effort
    }
  }

  const getCreatorId = (
    item: ChangeRequestItem & Record<string, unknown>,
  ): string => {
    const raw =
      item.createdBy ??
      item.createdById ??
      item.userId ??
      item.requesterId ??
      item.originatorId ??
      item.requestedBy ??
      item.modifiedBy ??
      item.ownerId ??
      "";
    return raw != null && raw !== "" ? String(raw) : "";
  };

  return items.map((item) => {
    const createdByKey = getCreatorId(
      item as ChangeRequestItem & Record<string, unknown>,
    );
    const userInfo = createdByKey ? userMap[createdByKey] : undefined;

    return {
      ...item,
      createdBy: createdByKey || item.createdBy,
      projectName:
        item.projectName ||
        projectMap[item.projectId] ||
        item.projectId ||
        "Unknown Project",
      createdByName:
        userInfo?.name || item.createdByName || createdByKey || "Unknown User",
      createdByAvatar: userInfo?.avatar || "U",
    };
  });
}
