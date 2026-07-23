import { fetchData } from "@/utils/fetchData";

export interface CreateChangeRequestPayload {
  projectId: string,
  typeOfChange: string,
  descOfPresentSituation: string,
  justOfChange: string,
  systemOrAssetToChange: string,
  detailsOfNewChangesRequired: string,
  benefitOfChange: string,
  potentialRisk: string,
  impact: string,
  likelihoodOfRisk: "LOW",
  impactValue: "LOW",
  riskValue: "LOW",
  mitigation: string,
  risks: [
    {
      id: string,
      category: string,
      benefitOfChange: string
    }
  ],
  approvalLevel: string
}

export const CreateChangeRequest = async (payload: CreateChangeRequestPayload ) => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;
    const endpoint = `${BASE_URL}/api/v1/change-requests`;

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
