import { fetchData } from '@/utils/fetchData';

export type TaskStatus = 'TO_DO' | 'IN_PROGRESS' | 'COMPLETE';
export type TaskType = 'PERSONAL' | 'PROJECT';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface CreateTaskPayload {
  title: string;
  description: string;
  deadline: string;      
  overdue: string;       
  taskStatus: TaskStatus;
  taskType: TaskType;
  taskPriority: TaskPriority;
  projectId: string | null;
  assigneeIds: string[] ; 
}

export const createTask = async (values: CreateTaskPayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/tasks`;

  return fetchData(endpoint, {
    method: "POST",
    body: JSON.stringify(values),
  });
};
 

// import { ApiResponse, Task } from '@/utils/types';
// import { fetchData } from '@/utils/fetchData';

// // We use Omit to exclude 'id' from the values because 
// // the backend generates the ID, we don't send it.
// export const createTask = async (values: Omit<Task, 'id' | 'completed'>) => {
  
//   // Ensure we hit the correct endpoint based on your Base URL setup
//   const endpoint = '/tasks';
 
//   return fetchData<ApiResponse<Task>>(endpoint, {
//     method: "POST",
//     body: JSON.stringify(values),
//   });
// };