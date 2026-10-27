// src/actions/approvals/deleteApproval.ts
import { fetchData } from "@/utils/fetchData";
import {
  authBaseUrl,
  jsonHeaders,
  mapMutation,
  mutationError,
  type ApiEnvelope,
  type MutationResult,
} from "./helpers";

export interface DeleteApprovalGroupPayload {
  id: string;
  organizationId: string;
}

export interface DeleteApprovalLevelPayload {
  id: string;
  organizationId: string;
}

export async function deleteApprovalGroup(
  payload: DeleteApprovalGroupPayload,
): Promise<MutationResult> {
  try {
    const response = await fetchData<ApiEnvelope>(
      `${authBaseUrl()}/api/v1/Approvals/delete-approval-group`,
      {
        method: "DELETE",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return mapMutation(response, "Approval group deleted");
  } catch (error: unknown) {
    console.error("deleteApprovalGroup error:", error);
    return mutationError(error);
  }
}

export async function deleteApprovalLevel(
  payload: DeleteApprovalLevelPayload,
): Promise<MutationResult> {
  try {
    const response = await fetchData<ApiEnvelope>(
      `${authBaseUrl()}/api/v1/Approvals/delete-approval-level`,
      {
        method: "DELETE",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return mapMutation(response, "Approval level deleted");
  } catch (error: unknown) {
    console.error("deleteApprovalLevel error:", error);
    return mutationError(error);
  }
}