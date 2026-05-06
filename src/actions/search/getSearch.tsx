import { fetchData } from '@/utils/fetchData';
import Cookies from "js-cookie";

export type SearchEntityType = 'all' | 'tasks' | 'users' | 'organizations' | 'projects' | 'comments';

export const getSearchAction = async (values: {
  q: string;
  type?: SearchEntityType;
  page?: number;
  limit?: number;
}) => {
  try {
    const { q, type, page, limit } = values;
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const queryParams = new URLSearchParams();
    if (q) queryParams.append('q', q);
    if (type) queryParams.append('type', type || 'all');
    if (page) queryParams.append('page', String(page));
    if (limit) queryParams.append('limit', String(limit || 10));

    const endpoint = `${BASE_URL}/api/v1/search?${queryParams.toString()}`;

    const response = await fetchData<any>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    return {
      success: response?.status || false,
      data: response?.data || [],
      total: response?.data?.total || 0,
      message: response?.message || "Search results fetched successfully"
    };

  } catch (error: any) {
    console.error("GLOBAL SEARCH ERROR:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to perform global search"
    };
  }
};