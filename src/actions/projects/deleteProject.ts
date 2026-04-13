import { fetchData } from "@/utils/fetchData";

export async function deleteProject(projectId: string) {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    
    try {
        // fetchData is likely already returning the parsed JSON object
        const result = await fetchData(`${BASE_URL}/api/v1/projects/${projectId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
        });

        // If the fetch was successful, result is already your data
        return result; 
        
    } catch (error: any) {
        console.error("Delete Error:", error);
        
        return { 
            status: false, 
            success: false,
            // If it's a 401/403/500, fetchData might throw an error with a message
            message: error.message || "Failed to delete project"
        };
    }
}