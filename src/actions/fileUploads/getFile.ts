import { fetchData } from "@/utils/fetchData";

export const getProjectFiles = async (
  projectId: string, 
  options: { currentPage?: number; pageSize?: number; organizationId?: string; uploadedBy?: string } = {}
) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    const params = new URLSearchParams({
      projectId,
      // Default to page 1 and a healthy page size if not provided
      currentPage: (options.currentPage || 1).toString(),
      pageSize: (options.pageSize || 100).toString(),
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
      success: !!response && (response.status === true || response.statusCode === 200),
      // FIX: Check for 'projectFiles' key, then fallback to 'items', then 'data'
      data: response?.data?.projectFiles || response?.data?.items || response?.data || [],
      total: response?.data?.total || 0
    };
  } catch (error: any) {
    console.error("Error fetching project files:", error);
    return { success: false, data: [], total: 0 };
  }
};