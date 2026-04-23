import { fetchData } from "@/utils/fetchData";

export async function deleteProject(projectId: string) {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    
    try {
        const result = await fetchData(`${BASE_URL}/api/v1/projects/${projectId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
        });
        return result; 
    } catch (error: any) {
        console.error("Delete Error:", error);
        return { 
            status: false, 
            success: false,
            message: error.message 
        };
    }
}