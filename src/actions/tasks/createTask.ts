import { fetchData } from '@/utils/fetchData';
 
export const createRole = async (values: {
  organizationId: string;
  name: string;
  permissions: { permissionName: string }[];
}) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
 
  const endpoint = `${BASE_URL}/api/v1/tasks`;
 
  return fetchData(endpoint, {
    method: "POST",
    body: JSON.stringify(values),
  });
};
 

// import { ApiResponse, Task } from '@/utils/types';
// import { fetchData } from '@/utils/fetchData';

// // We use Omit to exclude 'id' from the values because 
// // the backend generates the ID, we don't send it.
// export const createTask = async (values: Omit<Task, 'id' | 'completed'>) => {
  
//   // Ensure we hit the correct endpoint based on your Base URL setup
//   const endpoint = '/tasks';
 
//   return fetchData<ApiResponse<Task>>(endpoint, {
//     method: "POST",
//     body: JSON.stringify(values),
//   });
// };