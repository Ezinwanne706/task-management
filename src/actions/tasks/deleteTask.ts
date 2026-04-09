import { fetchData } from '@/utils/fetchData';
import { ApiResponse } from '@/utils/types';

export const deleteTaskAction = async (taskId: string): Promise<ApiResponse<null> | null> => {
  // Relative path works because fetchData uses window.location.origin
  return await fetchData<ApiResponse<null>>(`/api/v1/tasks/${taskId}`, {
    method: 'DELETE',
  });
};