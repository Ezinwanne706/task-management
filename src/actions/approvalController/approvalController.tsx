import { fetchData } from "@/utils/fetchData";
import { ApiResponse } from "@/utils/types"; 

const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

export interface declinePayload {
  reasonNote: string;
  otp?: string;
}

export const declineAction = async (
  approvalId: string, 
  payload: declinePayload
): Promise<ApiResponse<any>> => {
  
  try {
    const result = await fetchData<ApiResponse<any>>(`${BASE_URL}/api/v1/approvals/${approvalId}/decline`, {
      method: "POST", 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    return result as ApiResponse<any>; 
  } catch (error: any) {
    console.error("Decline Action Error:", error);
    
    return { 
      status: false, 
      statusCode: error.statusCode || 500,
      message: error.message || "An unexpected error occurred while declining the project.",
      data: null
    };
  }
};

export interface approvePayload {
reasonNote: string;
  otp?: string;
}

export const approveAction = async (
  approvalId: string, 
  payload: approvePayload
): Promise<ApiResponse<any>> => {
  
  try {
    const result = await fetchData<ApiResponse<any>>(`${BASE_URL}/api/v1/approvals/${approvalId}/approve`, {
      method: "POST", 
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    // Explicitly cast to prevent the compiler from complaining about potential null types
    return result as ApiResponse<any>; 
  } catch (error: any) {
    console.error("Approve Action Error:", error);
    
    // Fallback safe object matching your structural schema rules exactly
    return { 
      status: false, 
      statusCode: error.statusCode || 500,
      message: error.message || "An unexpected error occurred while approving the project.",
      data: null
    };
  }
};