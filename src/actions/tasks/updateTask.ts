import { fetchData } from '@/utils/fetchData';
import { ApiResponse, Task } from '@/utils/types';
import { CreateTaskPayload } from './createTask';

export const updateTaskAction = async (
  taskId: string, 
  values: Partial<CreateTaskPayload>
): Promise<ApiResponse<Task> | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/tasks/${taskId}`;

  return fetchData<ApiResponse<Task>>(endpoint, {
    method: "PUT",
    body: JSON.stringify(values),
  });
};