import { fetchData } from "@/utils/fetchData";

export interface CreateApprovalGroupPayload {
  name: string;
  defaultApproverUserId: string;
  organizationId: string;
  groupMembersUserIds: string[]; 
}

export const CreateApprovalGroupAction = async (payload: CreateApprovalGroupPayload) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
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

export interface CreateApprovalLevelPayload {

  approvalLevelType: "ONE_LEVEL",
  organizationId: string,
  approvalGroups: [
    {
      groupId: string,
      level: 0
    }
  ]

}

export const CreateApprovalLevelPayload = async (payload: { 
approvalLevelType: "ONE_LEVEL",
  organizationId: string,
  approvalGroups: [
    {
      groupId: string,
      level: 0
    }
  ]
 }) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/Approvals/create-approval-level`;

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
    return { success: false };
  }
};
