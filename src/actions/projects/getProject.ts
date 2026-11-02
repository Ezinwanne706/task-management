// src/actions/change-request/getProjectsAction.ts
import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export const getProjectsAction = async (values?: {
  currentPage?: number;
  pageSize?: number;
  status?: string;
  approvalStatus?: "PENDING" | "APPROVED" | "DECLINED";
  projectPriority?: "LOW" | "MEDIUM" | "HIGH";
  approverId?: string;
  approvedBy?: string;
  declinedBy?: string;
  organizationId?: string;
  search?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
  sortBy?: "createdAt" | "name" | "status" | "deadline" | "updatedAt";
  sortOrder?: "ASC" | "DESC";
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const queryParams = new URLSearchParams();

    queryParams.append("currentPage", String(values?.currentPage || 1));
    queryParams.append("pageSize", String(values?.pageSize || 10));

    if (values?.status) queryParams.append("status", values.status);
    if (values?.approvalStatus)
      queryParams.append("approvalStatus", values.approvalStatus);
    if (values?.projectPriority)
      queryParams.append("projectPriority", values.projectPriority);
    if (values?.approverId) queryParams.append("approverId", values.approverId);
    if (values?.approvedBy) queryParams.append("approvedBy", values.approvedBy);
    if (values?.declinedBy) queryParams.append("declinedBy", values.declinedBy);

    const organizationId =
      values?.organizationId || Cookies.get("organizationId") || undefined;
    if (organizationId) {
      queryParams.append("organizationId", organizationId);
    }

    if (values?.search) queryParams.append("search", values.search);
    if (values?.deadlineFrom)
      queryParams.append("deadlineFrom", values.deadlineFrom);
    if (values?.deadlineTo) queryParams.append("deadlineTo", values.deadlineTo);
    if (values?.sortBy) queryParams.append("sortBy", values.sortBy);
    if (values?.sortOrder) queryParams.append("sortOrder", values.sortOrder);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${BASE_URL}/api/v1/projects?${queryParams.toString()}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    return {
      success: response?.status || response?.success || false,
      data: response?.data?.projects || response?.data || [],
      total: response?.data?.total || 0,
      message: response?.message || "Projects fetched successfully",
    };
  } catch (error: any) {
    return {
      success: false,
      data: [],
      total: 0,
      error: error?.message || "Failed to fetch projects",
    };
  }
};


export const getProjectById = async (values?: {
  id?: string;
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const projectId = values?.id;

    if (!projectId) {
      return {
        success: false,
        data: null,
        error: "Project ID is required",
      };
    }

    const queryParams = new URLSearchParams();

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          queryParams.append(key, value.toString());
        }
      });
    }

    const queryString = queryParams.toString();
    const url = `${BASE_URL}/api/v1/projects/${projectId}${queryString ? `?${queryString}` : ""}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    return {
      success: response?.status || response?.success || false,
      data: response?.data || null,
      message: response?.message || "Project fetched successfully",
    };
  } catch (error: any) {
    return {
      success: false,
      data: null,
      error: error?.message || "Failed to fetch project",
    };
  }
};