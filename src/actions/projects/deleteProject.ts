
export async function deleteProject(projectId: string) {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    try {
        const response = await fetch(`${BASE_URL}/api/v1/projects/${projectId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
        });

        const result = await response.json();
        
        return result; 
    } catch (error: any) {
        return { 
            status: false, 
            message: "Connection Refused" // Fallback only if the server is literally down
        };
    }
}