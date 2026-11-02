import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export interface GetUsersParams {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  status?:
    | "PENDING"
    | "INACTIVE"
    | "ACTIVE"
    | "SUSPENDED"
    | "SUCCESSFUL"
    | "FAILED";
  userType?:
    | "PLATFORMSTAFF"
    | "ORGANIZATIONSTAFF"
    | "USER"
    | "ORGANIZATION"
    | "MANAGEMENTSTAFF"
    | "TEAMLEAD";
  organizationId?: string;
  departmentId?: string;
  roleId?: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  status: string;
  userType: string;
  phoneNumber?: string;
  email?: string;
  organizationId?: string | null;
  departmentId?: string | null;
  roleId: string;
  dateRegistered: string;
  [key: string]: unknown;
}

export async function getUsersAction(params: GetUsersParams = {}) {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

    if (!BASE_URL) {
      return {
        success: false,
        data: [] as User[],
        total: 0,
        error: "Reporting API base URL is not configured",
      };
    }

    const query = new URLSearchParams();

    const orgId =
      params.organizationId || Cookies.get("organizationId") || undefined;

    const safeParams: Record<string, string | number | undefined> = {
      ...params,
      organizationId: orgId,
      pageSize: Math.min(params.pageSize ?? 10, 100),
      currentPage: params.currentPage ?? 1,
    };

    Object.entries(safeParams).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, String(value));
      }
    });

    const url = `${BASE_URL.replace(/\/+$/, "")}/api/v1/users?${query.toString()}`;

    // Critical: do NOT attach startDate to this endpoint
    const response = await fetchData<any>(url, {
      method: "GET",
      skipCurrentDayFilter: true,
    });

    if (!response) {
      return {
        success: false,
        data: [] as User[],
        total: 0,
        error: "No response from users API",
      };
    }

    const usersList =
      response?.data?.users ||
      response?.data?.items ||
      (Array.isArray(response?.data) ? response.data : []) ||
      [];

    return {
      success: response?.status === true || response?.statusCode === 200,
      data: Array.isArray(usersList) ? (usersList as User[]) : [],
      total: response?.data?.total ?? usersList.length ?? 0,
      pagination: {
        currentPage: response?.data?.currentPage,
        pageSize: response?.data?.pageSize,
        totalPages: response?.data?.totalPages,
      },
      message: response?.message || "Users fetched successfully",
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch users";

    return {
      success: false,
      data: [] as User[],
      total: 0,
      error: message,
    };
  }
}
