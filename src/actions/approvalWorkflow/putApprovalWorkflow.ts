import { fetchData } from "@/utils/fetchData";

const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

export interface editApprovalGroupPayload {
  id: string;
  name: string;
  defaultApproverUserId: string;
  organizationId: string;
  groupMembersUserIds: string[];
}

export const editApprovalGroup = async (payload: editApprovalGroupPayload) => {
  try {
    const response = await fetchData<any>(`${BASE_URL}/api/v1/Approvals/update-approval-group`, {
      method: "PUT", 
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
    console.error("Failed to execute approval group updates:", error);
    return {
      success: false,
      message: error?.message || "An unexpected error occurred",
      data: null,
      statusCode: 500,
    };
  }
};

export type ApprovalLevelType =
  | "ONE_LEVEL"
  | "TWO_LEVEL"
  | "THREE_LEVEL"
  | "FOUR_LEVEL"
  | "FIVE_LEVEL"
  | "SIX_LEVEL"
  | "SEVEN_LEVEL"
  | "EIGHT_LEVEL"
  | "NINE_LEVEL"
  | "TEN_LEVEL";

export interface EditApprovalLevelPayload {
  id: string;
  approvalLevelType: ApprovalLevelType;
  organizationId: string;
  approvalGroups: {
    groupId: string;
    level: number;
  }[];
}

export const editApprovalLevel = async (payload: EditApprovalLevelPayload) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    const endpoint = `${BASE_URL}/api/v1/Approvals/update-approval-level`;

    const response = await fetchData<any>(endpoint, {
      method: "PUT",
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