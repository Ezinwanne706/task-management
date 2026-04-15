import { fetchData } from '@/utils/fetchData';

export async function getDepartmentsAction(params: { 
  currentPage?: number; 
  pageSize?: number; 
  search?: string 
}) {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const query = new URLSearchParams();
    
    if (params.currentPage) query.append('currentPage', params.currentPage.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());
    if (params.search) query.append('search', params.search);
    
    query.append('t', Date.now().toString());

    const url = `${reportingBase}/api/v1/departments?${query.toString()}`;

    const response = await fetchData<any>(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    return {
      success: response?.status || false,
      data: response?.data?.departments || [], 
      total: response?.data?.total || response?.data?.meta?.totalDepartments || 0, 
      message: response?.message || "Fetched"
    };
  } catch (error: any) {
    console.error("GET DEPT ERROR:", error);
    return { success: false, data: [], total: 0, error: error.message };
  }
}