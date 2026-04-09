import { fetchData } from '@/utils/fetchData';
import { Task, ApiResponse } from '@/utils/types';

export const updateTaskStatusAction = async (taskId: string, status: string): Promise<ApiResponse<Task> | null> => {
  return await fetchData<ApiResponse<Task>>(`/api/v1/tasks/${taskId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
};