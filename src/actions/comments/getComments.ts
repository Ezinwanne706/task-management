
import { fetchData } from "@/utils/fetchData";

export const getComments = async (projectId: string) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    const url = `${reportingBase}/api/v1/comments?projectId=${projectId}&pageSize=100&t=${Date.now()}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      cache: "no-store",
    });

    return {
      success: !!response && (response.status === true || response.statusCode === 200),
      data: response?.data?.comments || response?.data?.items || response?.data || [],
      total: response?.data?.total || 0
    };
  } catch (error: any) {
    console.error("Error fetching comments:", error);
    return { success: false, data: [], total: 0 };
  }
};