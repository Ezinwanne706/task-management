import { fetchData } from '@/utils/fetchData';
import { Task } from '@/utils/types';
 
export const createTask = async (values: Omit<Task, 'id' | 'completed'>) => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
 
  const endpoint = `${BASE_URL}/api/v1/tasks`;
 
  return fetchData(endpoint, {
    method: "POST",
    body: JSON.stringify(values),
  });
};
 

