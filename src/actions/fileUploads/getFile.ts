import { fetchData } from "@/utils/fetchData";

export const getProjectFiles = async (
  projectId: string, 
  options: { currentPage?: number; pageSize?: number; organizationId?: string; uploadedBy?: string } = {}
) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    // Create URLSearchParams to handle the query parameters correctly
    const params = new URLSearchParams({
      projectId,
      ...(options.currentPage && { currentPage: options.currentPage.toString() }),
      ...(options.pageSize && { pageSize: options.pageSize.toString() }),
      ...(options.organizationId && { organizationId: options.organizationId }),
      ...(options.uploadedBy && { uploadedBy: options.uploadedBy }),
    });

    const url = `${reportingBase}/api/v1/project-files?${params.toString()}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      skipCurrentDayFilter: true, 
      cache: "no-store",
    });

    return {
      success: !!response,
      data: response?.data || [],
    };
  } catch (error: any) {
    console.error("Error fetching project files:", error);
    return { success: false, data: [] };
  }
};