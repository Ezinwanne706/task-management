import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export const getMembers = async (values: {
  projectId?: string;
  pageSize?: number;
  currentPage?: number;
  userId?: string;
  organizationId?: string;
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const { projectId, pageSize, currentPage, userId, organizationId, filters } = values;
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const queryParams = new URLSearchParams();

    if (projectId && projectId !== "") queryParams.append('projectId', projectId);
    if (userId && userId !== "") queryParams.append('userId', userId);
    if (organizationId && organizationId !== "") queryParams.append('organizationId', organizationId);
    queryParams.append('currentPage', String(currentPage || 1));
    queryParams.append('pageSize', String(pageSize || 100));

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `${BASE_URL}/api/v1/project-members?${queryParams.toString()}`;

    const response = await fetchData<any>(endpoint, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: response?.status || false,
      data: response?.data?.projectMembers || [],
      total: response?.data?.total || 0,
      message: response?.message || "Success"
    };

  } catch (error: any) {
    console.error("getMembers Error:", error);
    return {
      success: false,
      data: [],
      error: error.message || "Failed to fetch members"
    };
  }
};
