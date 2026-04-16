'use client';

import { fetchData } from "@/utils/fetchData";

interface GetProjectsParams {
  currentPage?: number;
  pageSize?: number;
  status?: string;
  assigneeId?: string;
  departmentId?: string;
  search?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
}

export const getProjectsAction = async (params: GetProjectsParams = {}) => { 
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    const url = new URL(`${reportingBase}/api/v1/projects`);

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, value.toString());
      }
    });

    const response = await fetchData<any>(url.toString(), {
      method: "GET",
      headers: {
        "accept": "*/*",
      },
    });

    return {
      success: response?.status,
      data: response?.data?.projects || [], 
      pagination: response?.data?.pagination || null,
      message: response?.message,
    };
  } catch (error: any) {
    console.error("getProjectsAction Error:", error);
    return {
      success: false,
      data: [],
      error: error.message,
    };
  }
};