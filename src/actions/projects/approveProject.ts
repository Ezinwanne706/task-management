// import { fetchData } from "@/utils/fetchData";
// import { ApiResponse } from "@/utils/types"; 

// export interface approveProjectPayload {
//   reason?: string;
// }

// export const approveProject = async (
//   projectId: string, 
//   payload: approveProjectPayload
// ): Promise<ApiResponse<any>> => {
//   const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  
//   try {
//     const result = await fetchData<ApiResponse<any>>(`${BASE_URL}/api/v1/projects/${projectId}/approve`, {
//       method: "POST", 
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(payload),
//     });
    
//     return result as ApiResponse<any>; 
//   } catch (error: any) {
//     console.error("Approve Project Error:", error);
    
  
//     return { 
//       status: false, 
//       statusCode: error.statusCode || 500,
//       message: error.message || "An unexpected error occurred while approving the project.",
//       data: null
//     };
//   }
// };