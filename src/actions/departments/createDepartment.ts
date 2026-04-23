import { fetchData } from '@/utils/fetchData';
import Cookies from "js-cookie";

export interface CreateDepartmentPayload {
  departmentName: string;
  description?: string;
}


export interface DepartmentResponse {
  id: string;
  departmentName: string;
  description: string;
  organizationId: string;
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
 const token = Cookies.get("accessToken");

export const createDepartmentAction = async (values: CreateDepartmentPayload): Promise<CreateDepartmentApiResponse | null> => {
  const endpoint = `${BASE_URL}/api/v1/departments`;

  return fetchData<CreateDepartmentApiResponse>(endpoint, {
    method: "POST",
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(values),
    cache: 'no-store',
  });
};