'use client';

import { fetchData } from "@/utils/fetchData";

/**
 * Fetches all projects from the reporting API
 * Endpoint: GET /api/v1/projects
 */
export const getProjectsAction = async (page: number = 1, pageSize: number = 20) => {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const url = `${reportingBase}/api/v1/projects?page=${page}&pageSize=${pageSize}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "accept": "*/*",
      },
    });

    return {
      success: response?.status ?? false,
      data: response?.data?.projects || [],
      pagination: {
        total: response?.data?.total || 0,
        totalPages: response?.data?.totalPages || 0,
        currentPage: response?.data?.currentPage || 1,
      },
      message: response?.message || "Projects fetched successfully",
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