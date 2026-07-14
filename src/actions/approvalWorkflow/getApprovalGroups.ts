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
  taskType?: 'PERSONAL' | 'PROJECT' ;
  createdBy?: string;
  modifiedBy?: string;
  assigneeId?: string;
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const { currentPage, pageSize, search, projectId, organizationId, taskStatus, taskPriority, taskType, createdBy, modifiedBy, assigneeId, filters } = values;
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
      if (assigneeId) queryParams.append('assigneeId', assigneeId);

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
 
