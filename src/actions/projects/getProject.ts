// src/actions/projects/getProject.ts
'use client';

import { fetchData } from "@/utils/fetchData";

export const getProjectsAction = async () => { 
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const url = `${reportingBase}/api/v1/projects`; 

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "accept": "*/*",
      },
    });

    return {
      success: response?.status ?? false,
      data: response?.data?.projects || response?.data || [], 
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