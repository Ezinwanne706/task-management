import { fetchData } from '@/utils/fetchData';
import { ApiResponse } from '@/utils/types';

// Updated to include the actual data fields you are changing
export interface EditDepartmentPayload {
  departmentName: string;
  description: string;
}


/**
 * UPDATE an existing department
 */
export const editDepartmentAction = async (
  departmentId: string, 
  values: EditDepartmentPayload
): Promise<ApiResponse<any> | null> => {
  
const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
const endpoint = `${BASE_URL}/api/v1/departments/${departmentId}`;


  return fetchData<ApiResponse<any>>(endpoint, {
    method: "PUT",
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    cache: 'no-store',
  });
};