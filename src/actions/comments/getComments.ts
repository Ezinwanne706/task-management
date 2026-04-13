import { fetchData } from "@/utils/fetchData";

export const getComments = async (projectId: string) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    // Ensure the projectId is actually in the query string
    const url = `${reportingBase}/api/v1/comments?projectId=${projectId}&t=${Date.now()}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      cache: "no-store",
    });

    return {
      success: !!response,
      data: response?.data || [], // Pass the full data object so loadData can find .comments
    };
  } catch (error: any) {
    return { success: false, data: [] };
  }
};