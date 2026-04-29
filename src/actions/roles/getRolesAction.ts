/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '@/utils/fetchData';
import Cookies from "js-cookie";

export const getRolesAction = async (values: {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  organizationId?: string;
}) => {
  try {
    const { currentPage, pageSize, search, organizationId } = values;
    // Roles come from REPORTING API
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    if (!token) {
      console.error("No token found");
      return {
        success: false,
        data: [],
        total: 0,
        error: "No authentication token found"
      };
    }

    const queryParams = new URLSearchParams({
      currentPage: String(currentPage || 1),
      pageSize: String(pageSize || 100),
      search: search || "",
    });

    if (organizationId) {
      queryParams.append("organizationId", organizationId);
    }

    const query = queryParams.toString();
    const endpoint = `${BASE_URL}/api/v1/roles${query ? `?${query}` : ''}`;
    console.log("📍 Fetching roles from:", endpoint);

    const response = await fetchData<any>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("📡 Roles API response:", response);

    let rolesArray = [];
    let totalCount = 0;

    if (response?.data?.roles && Array.isArray(response.data.roles)) {
      rolesArray = response.data.roles;
      totalCount = response.data.total || rolesArray.length;
    } else if (response?.data && Array.isArray(response.data)) {
      rolesArray = response.data;
      totalCount = rolesArray.length;
    } else if (Array.isArray(response)) {
      rolesArray = response;
      totalCount = rolesArray.length;
    }

    console.log(`✅ Fetched ${rolesArray.length} roles`);
    console.log("Roles:", rolesArray.map((r: any) => ({ id: r.id, name: r.name })));

    return {
      success: true,
      data: rolesArray,
      total: totalCount,
      message: response?.message || "Fetched successfully"
    };

  } catch (error: any) {
    console.error("GET ROLES ERROR:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch roles"
    };
  }
};