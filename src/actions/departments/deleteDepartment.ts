/* eslint-disable @typescript-eslint/no-explicit-any */

import { fetchData } from '@/utils/fetchData';

export interface DeleteDepartmentApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: null;
}

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

export const deleteDepartmentAction = async (departmentId: string): Promise<DeleteDepartmentApiResponse | null> => {
  const endpoint = `${BASE_URL}/api/v1/departments/${departmentId}`;
  
  return fetchData<DeleteDepartmentApiResponse>(endpoint, {
    method: 'DELETE',
    cache: 'no-store',
  });
};