import { fetchData } from '@/utils/fetchData';
import Cookies from "js-cookie";

export const getRecentActivity = async (values: {
  timeRange?: 'today' | 'yesterday' | 'last7days' | 'last30days'| 'last90days' | 'thisWeek' | 'lastWeek' | 'thisMonth'| 'lastMonth' | 'thisQuarter' | 'thisYear' | 'custom';
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'week' | 'month' | 'quarter'|'year';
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
}) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const queryParams = new URLSearchParams();

    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value.toString());
      }
    });

    const query = queryParams.toString();
    const endpoint = `${BASE_URL}/api/v1/analytics/recent-activity?${query}`;

    const response = await fetchData<any>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    return {
      success: response?.status || false,
      data: response?.data || [], 
      message: response?.message || "Recent activity fetched successfully"
    };

  } catch (error: any) {
    console.error("GET RECENT ACTIVITY ERROR:", error);
    return {
      success: false,
      data: [],
      error: error.message || "Failed to fetch recent activity"
    };
  }
};