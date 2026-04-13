import { fetchData } from '@/utils/fetchData';
import { ApiResponse } from '@/utils/types';

export const deleteTaskAction = async (taskId: string): Promise<ApiResponse<null> | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<ApiResponse<null>>(`${BASE_URL}/api/v1/tasks/${taskId}`, {
    method: 'DELETE',
  });
};