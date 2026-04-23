
import { fetchData } from '@/utils/fetchData';
import { ApiResponse, Task } from '@/utils/types';

export const getTasksByUserAction = async (userId: string): Promise<ApiResponse<{ tasks: Task[], total: number }> | null> => {
  const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
  const endpoint = `${reportingBase}/api/v1/tasks/assignee/${userId}`;

  try {
    const result = await fetchData<ApiResponse<{ tasks: Task[], total: number }>>(endpoint, {
      method: "GET",
      cache: 'no-store' 
    });

    return result;
  } catch (error) {
    console.error("Error fetching tasks for user:", error);
    return null;
  }
};