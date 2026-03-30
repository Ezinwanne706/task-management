import { Task, ApiResponse } from '@/utils/types';

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

/**
 * GET all tasks
 */
export async function getTasksAction(): Promise<Task[]> {
  const res = await fetch(`${BASE_URL}/api/v1/tasks/{taskId}`, {
    cache: 'no-store', // Ensures we always get fresh data from staging
  });
  
  if (!res.ok) throw new Error('Failed to fetch tasks');
  
  const response: ApiResponse<Task[]> = await res.json();
  return response.data;
}

/**
 * POST a new task
 */
export async function createTaskAction(data: Partial<Task>): Promise<Task> {
  const res = await fetch(`${BASE_URL}/api/v1/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error('Failed to create task');
  
  const response: ApiResponse<Task> = await res.json();
  return response.data;
}

/**
 * PATCH (Update) an existing task
 */
export async function updateTaskAction(id: string, data: Partial<Task>): Promise<Task> {
  const res = await fetch(`${BASE_URL}/api/v1/tasks/{taskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) throw new Error('Failed to update task');
  
  const response: ApiResponse<Task> = await res.json();
  return response.data;
}

/**
 * DELETE a task
 */
export async function deleteTaskAction(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/v1/tasks/{taskId}`, {
    method: 'DELETE',
  });

  if (!res.ok) throw new Error('Failed to delete task');
}