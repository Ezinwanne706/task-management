// import { fetchData } from "@/utils/fetchData";
// import { ApiResponse } from "@/utils/types"; 

// export interface declineProjectPayload {
//   reason?: string;
// }

// export const declineProject = async (
//   projectId: string, 
//   payload: declineProjectPayload
// ): Promise<ApiResponse<any>> => {
//   const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
  
//   try {
//     const result = await fetchData<ApiResponse<any>>(`${BASE_URL}/api/v1/projects/${projectId}/decline`, {
//       method: "POST", 
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(payload),
//     });
    
//     // Explicitly cast to prevent the compiler from complaining about potential null types
//     return result as ApiResponse<any>; 
//   } catch (error: any) {
//     console.error("Decline Project Error:", error);
    
//     // Fallback safe object matching your structural schema rules exactly
//     return { 
//       status: false, 
//       statusCode: error.statusCode || 500,
//       message: error.message || "An unexpected error occurred while declining the project.",
//       data: null
//     };
//   }
// };