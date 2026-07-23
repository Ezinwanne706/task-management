import { fetchData } from "@/utils/fetchData"; 
const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

export interface DeleteApprovalGroupPayload {
  id: string;
  organizationId: string;
}

export const deleteApprovalGroup = async (payload: DeleteApprovalGroupPayload) => {
  try {
   
    const endpoint = `${BASE_URL}/api/v1/Approvals/delete-approval-group`;

    const response = await fetchData<any>(endpoint, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const isSuccess =
      response?.status === true ||
      response?.statusCode === 200 ||
      response?.statusCode === 201;

    return {
      success: isSuccess,
      message: response?.message || "Operation completed",
      data: response?.data || null,
      statusCode: response?.statusCode || (isSuccess ? 200 : 400),
    };
  } catch (error: any) {
    console.error("Failed to execute approval level updates:", error);
    return {
      success: false,
      message: error?.message || "An unexpected error occurred",
      data: null,
      statusCode: 500,
    };
  }
};

export interface DeleteApprovalLevelPayload {
  id: string;
  organizationId: string;
}

export const deleteApprovalLevel = async (payload: DeleteApprovalLevelPayload) => {
  try {
   
    const endpoint = `${BASE_URL}/api/v1/Approvals/delete-approval-level`;

    const response = await fetchData<any>(endpoint, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const isSuccess =
      response?.status === true ||
      response?.statusCode === 200 ||
      response?.statusCode === 201;

    return {
      success: isSuccess,
      message: response?.message || "Operation completed",
      data: response?.data || null,
      statusCode: response?.statusCode || (isSuccess ? 200 : 400),
    };
  } catch (error: any) {
    console.error("Failed to execute approval level updates:", error);
    return {
      success: false,
      message: error?.message || "An unexpected error occurred",
      data: null,
      statusCode: 500,
    };
  }
};