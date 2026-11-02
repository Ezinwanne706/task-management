import { fetchData } from '@/utils/fetchData';
import { ApiResponse, Task } from '@/utils/types';

export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' ;
export type TaskType = 'PERSONAL' | 'PROJECT';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface CreateTaskPayload {
  title: string;
  description: string;
  deadline: string;      
  overdue?: string;       
  taskStatus: TaskStatus;
  taskType: TaskType;
  taskPriority: TaskPriority;
  projectId?: string | null;
  assigneeIds?: string[]; 
  isCompleted?: boolean;
}

export const createTaskAction = async (values: CreateTaskPayload): Promise<ApiResponse<Task> | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/tasks`;

  return fetchData<ApiResponse<Task>>(endpoint, {
    method: "POST",
    body: JSON.stringify(values),
  });
};
