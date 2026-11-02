import { fetchData } from '@/utils/fetchData';
import { ApiResponse, Task } from '@/utils/types';

export interface AssignTaskPayload {
  userIds: string[];
}
export const assignTaskAction = async (
  taskId: string, 
  values: AssignTaskPayload
): Promise<ApiResponse<Task> | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/tasks/${taskId}/assignees`;

  return fetchData<ApiResponse<Task>>(endpoint, {
    method: "POST",
    body: JSON.stringify(values),
  });
};
