
export async function deleteProject(projectId: string) {
    try {
        const response = await fetch(`/api/v1/projects/${projectId}`, {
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