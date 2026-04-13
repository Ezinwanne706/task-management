import { fetchData } from '@/utils/fetchData';
import { Task, ApiResponse } from '@/utils/types';

export const updateTaskStatusAction = async (taskId: string, status: string): Promise<ApiResponse<Task> | null> => {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<ApiResponse<Task>>(`${BASE_URL}/api/v1/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};