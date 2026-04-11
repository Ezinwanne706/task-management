import { fetchData } from '@/utils/fetchData';
import { ApiResponse } from '@/utils/types';

export interface CreateDepartmentPayload {
  departmentName: string;
  description?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

/**
 * CREATE a new department
 */
export const createDepartmentAction = async (values: CreateDepartmentPayload): Promise<ApiResponse<CreateDepartmentPayload> | null> => {
  // Removed the trailing space at the end of the URL
  const endpoint = `${BASE_URL}/api/v1/departments`;

  return fetchData<ApiResponse<CreateDepartmentPayload>>(endpoint, {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    // Ensures the server knows this is a fresh write operation
    cache: 'no-store',
  });
};

