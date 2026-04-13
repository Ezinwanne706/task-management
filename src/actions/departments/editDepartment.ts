import { fetchData } from '@/utils/fetchData';

// Updated to include the actual data fields you are changing
export interface EditDepartmentPayload {
  departmentName: string;
  description: string;
}

// This is what the API actually returns
export interface DepartmentResponse {
  id: string;
  departmentName: string;
  description: string;
}

export interface EditDepartmentApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: DepartmentResponse;
}

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

/**
 * UPDATE an existing department
 */
export const editDepartmentAction = async (
  departmentId: string, 
  values: EditDepartmentPayload
): Promise<EditDepartmentApiResponse | null> => {
  const endpoint = `${BASE_URL}/api/v1/departments/${departmentId}`;

  return fetchData<EditDepartmentApiResponse>(endpoint, {
    method: "PUT",
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    cache: 'no-store',
  });
};