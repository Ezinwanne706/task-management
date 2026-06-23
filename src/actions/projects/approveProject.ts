import { fetchData } from "@/utils/fetchData";
import { ApiResponse } from "@/utils/types"; // Adjust this path to match your types folder location

export interface approveProjectPayload {
  reason?: string;
}

export const approveProject = async (
  projectId: string, 
  payload: approveProjectPayload
): Promise<ApiResponse<any>> => {
  const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  
  try {
    const result = await fetchData<ApiResponse<any>>(`${BASE_URL}/api/v1/projects/${projectId}/approve`, {
      method: "POST", 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    // Explicitly cast the return value as ApiResponse<any> to prevent the compiler 
    // from complaining about potential null types returned by the raw utility.
    return result as ApiResponse<any>; 
  } catch (error: any) {
    console.error("Approve Project Error:", error);
    
    // Fallback safe object matching your structural schema rules exactly
    return { 
      status: false, 
      statusCode: error.statusCode || 500,
      message: error.message || "An unexpected error occurred while approving the project.",
      data: null
    };
  }
};