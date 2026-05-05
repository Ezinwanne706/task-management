/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '@/utils/fetchData';

export async function getDepartmentLeadsAction(params: {
  currentPage?: number;
  pageSize?: number;
  userId?: string;
  departmentId?: string;
  sortBy?: 'createdAt' | 'userId' | 'departmentId';
  sortOrder?: 'ASC' | 'DESC';
}) {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const query = new URLSearchParams();

    // Standard Pagination
    if (params.currentPage) query.append('currentPage', params.currentPage.toString());
    if (params.pageSize) query.append('pageSize', params.pageSize.toString());
    
    // Filters
    if (params.userId) query.append('userId', params.userId);
    if (params.departmentId) query.append('departmentId', params.departmentId);
    
    // Sorting
    if (params.sortBy) query.append('sortBy', params.sortBy);
    if (params.sortOrder) query.append('sortOrder', params.sortOrder);
    
    // Cache busting
    query.append('t', Date.now().toString());

    const url = `${reportingBase}/api/v1/department-leads?${query.toString()}`;

    const response = await fetchData<any>(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    return {
      success: response?.status || false,
      data: response?.data?.departmentLeads|| [], 
      stats: response?.data?.stats || null, 
      message: response?.message || "Department leads fetched successfully"
    };
  } catch (error: any) {
    console.error("GET DEPT LEADS ERROR:", error);
    return { 
      success: false, 
      data: [], 
      error: error.message || "An unexpected error occurred" 
    };
  }
}