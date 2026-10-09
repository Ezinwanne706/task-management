import { fetchData } from "@/utils/fetchData";
import { Task, ApiResponse } from "@/utils/types";

/**
 * PATCH task status.
 * Body uses `taskStatus` (same field name as create/update task).
 */
export const updateTaskStatusAction = async (
  taskId: string,
  status: string,
): Promise<ApiResponse<Task> | null> => {
  if (!taskId) {
    throw new Error("Task ID is required");
  }

  const BASE_URL = (
    process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL ||
    process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL ||
    process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
    ""
  ).replace(/\/+$/, "");

  if (!BASE_URL) {
    throw new Error("Task API base URL is not configured");
  }

  const normalized = String(status || "")
    .toUpperCase()
    .trim();

  return await fetchData<ApiResponse<Task>>(
    `${BASE_URL}/api/v1/tasks/${taskId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({
        taskStatus: normalized,
      }),
    },
  );
};
