'use server';

import { revalidatePath } from 'next/cache';
import { fetchData } from '@/utils/fetchData';

/**
 * @param taskId - ID of the task
 * @param userIds - Array of member IDs
 * @param path - The current window path (e.g., /projects/marketing-campaign)
 */
export async function assignTaskAction(taskId: string, userIds: string[], path?: string) {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

    try {
        const result = await fetchData(`${BASE_URL}/api/v1/tasks/${taskId}/assignees`, {
            method: 'POST',
            body: JSON.stringify({ userIds }),
        });

        if (result.error) throw new Error(result.error);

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