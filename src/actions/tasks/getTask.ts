'use server';

import { fetchData } from '@/utils/fetchData';

export interface GetTasksParams {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  id?: string; // This is the User ID filter that worked in Swagger
  projectId?: string;
  taskStatus?: 'TO_DO' | 'IN_PROGRESS' | 'DONE';
  taskPriority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  taskType?: 'PERSONAL' | 'TEAM' | 'CLIENT';
}

export async function getTasksAction(params: GetTasksParams) {
  try {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    // 1. Build the Query String dynamically
    const query = new URLSearchParams();
    
    // Loop through params and add to query if they exist
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value.toString());
      }
    });

    // Add a cache buster
    query.append('t', Date.now().toString());

    const url = `${reportingBase}/api/v1/tasks?${query.toString()}`;

    // 2. Execute Request
    const response = await fetchData<any>(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    // 3. Standardize Output
    // Your API returns either { data: { tasks: [] } } or just { data: [] }
    const tasks = response?.data?.tasks || response?.data || [];
    
    return {
      success: true,
      data: Array.isArray(tasks) ? tasks : [],
      pagination: response?.data?.pagination || null,
      message: response?.message || "Tasks fetched successfully"
    };

  } catch (error: any) {
    console.error("getTasksAction Error:", error.message);
    return {
      success: false,
      data: [],
      error: error.message || "Failed to fetch tasks"
    };
  }
}