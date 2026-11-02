// e.g. src/actions/roles/getRolesAction.ts
import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export const getRolesAction = async (values: {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  organizationId?: string;
}) => {
  try {
    const { currentPage, pageSize, search, organizationId } = values;
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    if (!token) {
      return {
        success: false,
        data: [],
        total: 0,
        error: "No authentication token found",
      };
    }

    if (!BASE_URL) {
      return {
        success: false,
        data: [],
        total: 0,
        error: "Reporting API base URL is not configured",
      };
    }

    const queryParams = new URLSearchParams({
      currentPage: String(currentPage || 1),
      pageSize: String(pageSize || 100),
    });

    if (search) queryParams.append("search", search);
    if (organizationId) queryParams.append("organizationId", organizationId);

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/roles?${queryParams.toString()}`;

    const response = await fetchData<{
      message?: string;
      data?: { roles?: unknown[]; total?: number } | unknown[];
    }>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    let rolesArray: unknown[] = [];
    let totalCount = 0;

    if (response?.data && typeof response.data === "object" && !Array.isArray(response.data)) {
      const d = response.data as { roles?: unknown[]; total?: number };
      if (Array.isArray(d.roles)) {
        rolesArray = d.roles;
        totalCount = d.total || rolesArray.length;
      }
    } else if (Array.isArray(response?.data)) {
      rolesArray = response.data;
      totalCount = rolesArray.length;
    } else if (Array.isArray(response)) {
      rolesArray = response;
      totalCount = rolesArray.length;
    }

    return {
      success: true,
      data: rolesArray,
      total: totalCount,
      message: response?.message || "Fetched successfully",
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch roles";
    return {
      success: false,
      data: [],
      total: 0,
      error: message,
    };
  }
};