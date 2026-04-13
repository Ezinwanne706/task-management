'use server';

import { fetchData } from '@/utils/fetchData';
import { ApiResponse, Task } from '@/utils/types';

/**
 * Fetches all tasks assigned to a specific user.
 * hits: GET /api/v1/tasks/assignee/{userId}
 */
export const getTasksByUserAction = async (userId: string): Promise<ApiResponse<{ tasks: Task[], total: number }> | null> => {
  // Note: Using the reporting base URL specifically for this endpoint
  const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
  const endpoint = `${reportingBase}/api/v1/tasks/assignee/${userId}`;

  try {
    const result = await fetchData<ApiResponse<{ tasks: Task[], total: number }>>(endpoint, {
      method: "GET",
      cache: 'no-store' // Ensure we get fresh assignments
    });

    return result;
  } catch (error) {
    console.error("Error fetching tasks for user:", error);
    return null;
  }
};