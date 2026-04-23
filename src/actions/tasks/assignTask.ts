/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { revalidatePath } from 'next/cache';
import { fetchData } from '@/utils/fetchData';
import { ApiResponse, Task } from '@/utils/types';

interface AssignTaskPayload {
    userIds: string[];
}

interface AssignTaskResponse {
    success?: boolean;
    error?: string;
    data?: any;
}

/**
 * @param taskId - ID of the task
 * @param userIds - Array of member IDs
 * @param path - The current window path (e.g., /projects/marketing-campaign)
 */
export async function assignTaskAction(
    taskId: string, 
    userIds: string[], 
    path?: string
) {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

    try {
        const result = await fetchData<AssignTaskResponse>(`${BASE_URL}/api/v1/tasks/${taskId}/assignees`, {
            method: 'POST',
            body: JSON.stringify({ userIds }),
        });

        if (result && typeof result === 'object' && 'error' in result && result.error) {
            throw new Error(result.error);
        }

        // Revalidate the dynamic slug page specifically
        if (path) {
            revalidatePath(path);
        } else {
            // Fallback to layout revalidation if path isn't provided
            revalidatePath('/projects', 'layout');
        }

        return { success: true, data: result };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

// Alternative version using ApiResponse type (kept for compatibility)
export const assignTaskActionWithPayload = async (
    taskId: string,
    values: AssignTaskPayload
): Promise<ApiResponse<Task> | null> => {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const endpoint = `${BASE_URL}/api/v1/tasks/${taskId}/assignees`;

    return fetchData<ApiResponse<Task>>(endpoint, {
        method: "POST",
        body: JSON.stringify(values),
    });
};