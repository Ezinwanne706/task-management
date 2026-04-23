/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '@/utils/fetchData';
import Cookies from "js-cookie";

export const getDepartmentsAction = async (values: {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  organizationId?: string;
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const { currentPage, pageSize, search, organizationId, filters } = values;
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const queryParams = new URLSearchParams({
      currentPage: String(currentPage || 1),
      pageSize: String(pageSize || 10),
      search: String(search|| ""),
      organizationId: String(organizationId||"")
    });

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    const endpoint = `${BASE_URL}/api/v1/departments?${query}`;

    const response = await fetchData<any>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: response?.status || false,
      data: response?.data?.departments || [],
      total: response?.data?.total || 0,
      message: response?.message || "Fetched successfully"
    };

  } catch (error: any) {
    console.error("GET DEPT ERROR:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch departments"
    };
  }
};