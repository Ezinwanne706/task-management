import { fetchData } from '@/utils/fetchData';
import { ApiResponse } from '@/utils/types';

export const deleteDepartmentAction = async (departmentId: string): Promise<ApiResponse<any> | null> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  return await fetchData<ApiResponse<null>>(`${BASE_URL}/api/v1/departments/${departmentId}`, {
    method: 'DELETE',
  });
};