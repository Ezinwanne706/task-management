import { fetchData } from "@/utils/fetchData"; 

const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

export interface CreateApprovalGroupPayload {
  name: string;
  defaultApproverUserId: string;
  organizationId: string;
  groupMembersUserIds: string[]; 
}

export const CreateApprovalGroupAction = async (payload: CreateApprovalGroupPayload) => {
  try {
   
    const endpoint = `${BASE_URL}/api/v1/Approvals/create-approval-group`;

    const response = await fetchData<any>(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload), 
    });

    return {
      success: !!response,
      data: response,
    };
  } catch (error) {
    console.error("Failed to execute approval group creation:", error);
    return { success: false };
  }
};


export const CreateApprovalLevelPayload = async (payload: {
  approvalLevelType: string;
  organizationId: string;
  approvalGroups: {
    groupId: string;
    level: number;
  }[];
}) => {
  try {
    const endpoint = `${BASE_URL}/api/v1/Approvals/create-approval-level`;

    const response = await fetchData<any>(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    // Check the actual status returned inside the API response body
    const isSuccess = response?.status === true || response?.statusCode === 200 || response?.statusCode === 201;

    return {
      success: isSuccess,
      message: response?.message || "Operation failed",
      data: response?.data || null,
      statusCode: response?.statusCode || (isSuccess ? 200 : 400),
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "An unexpected error occurred",
      data: null,
      statusCode: 500,
    };
  }
};