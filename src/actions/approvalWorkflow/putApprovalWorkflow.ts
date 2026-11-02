// src/actions/approvals/editApproval.ts
import { fetchData } from "@/utils/fetchData";
import {
  authBaseUrl,
  jsonHeaders,
  mapMutation,
  mutationError,
  type ApiEnvelope,
  type MutationResult,
} from "./helpers";

export interface EditApprovalGroupPayload {
  id: string;
  name: string;
  defaultApproverUserId: string;
  organizationId: string;
  groupMembersUserIds: string[];
}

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
  approvalGroups: { groupId: string; level: number }[];
}

export async function editApprovalGroup(
  payload: EditApprovalGroupPayload,
): Promise<MutationResult> {
  try {
    const response = await fetchData<ApiEnvelope>(
      `${authBaseUrl()}/api/v1/Approvals/update-approval-group`,
      {
        method: "PUT",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return mapMutation(response, "Approval group updated");
  } catch (error: unknown) {
    console.error("editApprovalGroup error:", error);
    return mutationError(error);
  }
}

export async function editApprovalLevel(
  payload: EditApprovalLevelPayload,
): Promise<MutationResult> {
  try {
    const response = await fetchData<ApiEnvelope>(
      `${authBaseUrl()}/api/v1/Approvals/update-approval-level`,
      {
        method: "PUT",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return mapMutation(response, "Approval level updated");
  } catch (error: unknown) {
    console.error("editApprovalLevel error:", error);
    return mutationError(error);
  }
}

/** @deprecated Use EditApprovalGroupPayload */
export type editApprovalGroupPayload = EditApprovalGroupPayload;
