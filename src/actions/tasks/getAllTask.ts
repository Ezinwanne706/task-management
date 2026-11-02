// import { fetchData } from '@/utils/fetchData';

// export interface GetTasksParams {
//   currentPage?: number;
//   pageSize?: number;
//   search?: string;
//   id?: string; 
//   projectId?: string;
//   taskStatus?: 'TO_DO' | 'IN_PROGRESS' | 'DONE';
//   taskPriority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
//   taskType?: 'PERSONAL' | 'TEAM' | 'CLIENT';
//   assigneeId?: string;
// }

// export async function getTasksAction(params: GetTasksParams) {
//   try {
//     const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
//     const query = new URLSearchParams();
    
//     Object.entries(params).forEach(([key, value]) => {
//       if (value !== undefined && value !== null && value !== '') {
//         query.append(key, value.toString());
//       }
//     });

//     query.append('t', Date.now().toString());

//     const url = `${reportingBase}/api/v1/tasks?${query.toString()}`;

//     const response = await fetchData<any>(url, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       cache: 'no-store',
//     });

//     const tasks = response?.data?.tasks || response?.data || [];
    
//     return {
//       success: true,
//       data: Array.isArray(tasks) ? tasks : [],
//       pagination: response?.data?.pagination || null,
//       message: response?.message || "Tasks fetched successfully"
//     };

//   } catch (error: any) {
//     console.error("getTasksAction Error:", error.message);
//     return {
//       success: false,
//       data: [],
//       error: error.message || "Failed to fetch tasks"
//     };
//   }
// }

import { fetchData } from '@/utils/fetchData';
import Cookies from "js-cookie";

export const getTasksAction = async (values: {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  projectId?: string;
  organizationId?: string;
  taskStatus?: 'TO_DO' | 'IN_PROGRESS' | 'DONE';
  taskPriority?: 'LOW' | 'MEDIUM' | 'HIGH';
  taskType?: 'PERSONAL' | 'PROJECT';
  createdBy?: string;
  modifiedBy?: string;
  assigneeId?: string;
  sortBy?: string;
  sortOrder?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
  overdue?: boolean;
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const {
      currentPage,
      pageSize,
      search,
      projectId,
      organizationId,
      taskStatus,
      taskPriority,
      taskType,
      createdBy,
      modifiedBy,
      assigneeId,
      sortBy,
      sortOrder,
      deadlineFrom,
      deadlineTo,
      overdue,
      filters,
    } = values;
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const token = Cookies.get("accessToken");

    const queryParams = new URLSearchParams();
    if (currentPage) queryParams.append('currentPage', String(currentPage));
    if (pageSize) queryParams.append('pageSize', String(pageSize || 10));
    if (search) queryParams.append('search', search);
    if (projectId) queryParams.append('projectId', projectId);
    if (organizationId) queryParams.append('organizationId', organizationId);
    if (taskStatus) queryParams.append('taskStatus', taskStatus);
    if (taskPriority) queryParams.append('taskPriority', taskPriority);
    if (taskType) queryParams.append('taskType', taskType);
    if (createdBy) queryParams.append('createdBy', createdBy);
    if (modifiedBy) queryParams.append('modifiedBy', modifiedBy);
    if (assigneeId) queryParams.append('assigneeId', assigneeId);
    if (sortBy) queryParams.append('sortBy', sortBy);
    if (sortOrder) queryParams.append('sortOrder', sortOrder);
    if (deadlineFrom) queryParams.append('deadlineFrom', deadlineFrom);
    if (deadlineTo) queryParams.append('deadlineTo', deadlineTo);
    if (overdue !== undefined) queryParams.append('overdue', String(overdue));

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `${BASE_URL}/api/v1/tasks?${queryParams.toString()}`;

    const response = await fetchData<any>(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    return {
      success: response?.status || false,
      data: response?.data?.tasks || response?.data || [],
      total: response?.data?.total || 0,
      message: response?.message || "Tasks fetched successfully"
    };

  } catch (error: any) {
    console.error("GET TASKS ERROR:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch tasks"
    };
  }
};