import { fetchData } from '@/utils/fetchData';

export interface CreateDepartmentPayload {
  departmentName: string;
  description?: string;
}

// This is what the API actually returns
export interface DepartmentResponse {
  id: string;
  departmentName: string;
  description: string;
}

export interface CreateDepartmentApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: DepartmentResponse;
  id: string;
  departmentId: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

/**
 * CREATE a new department
 */
export const createDepartmentAction = async (values: CreateDepartmentPayload): Promise<CreateDepartmentApiResponse | null> => {
  const endpoint = `${BASE_URL}/api/v1/departments`;

  return fetchData<CreateDepartmentApiResponse>(endpoint, {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(values),
    cache: 'no-store',
  });
};