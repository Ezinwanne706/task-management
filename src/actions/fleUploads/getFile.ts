import { fetchData } from "@/utils/fetchData";

export const getProjectFiles = async (projectId: string) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const url = `${reportingBase}/api/v1/projects-files`;

    const response = await fetchData<any>(url, {
      method: "GET",
      skipCurrentDayFilter: true, // Keep the URL clean like we did for members
      cache: "no-store",
    });

    return {
      success: !!response,
      data: response?.data || [],
    };
  } catch (error: any) {
    return { success: false, data: [] };
  }
};