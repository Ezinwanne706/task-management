// src/actions/approvals/createApproval.ts
import { fetchData } from "@/utils/fetchData";
import {
  authBaseUrl,
  jsonHeaders,
  mapMutation,
  mutationError,
  type ApiEnvelope,
  type MutationResult,
} from "./helpers";

export interface CreateApprovalGroupPayload {
  name: string;
  defaultApproverUserId: string;
  organizationId: string;
  groupMembersUserIds: string[];
}

export interface CreateApprovalLevelPayload {
  approvalLevelType: string;
  organizationId: string;
  approvalGroups: { groupId: string; level: number }[];
}

export async function CreateApprovalGroupAction(
  payload: CreateApprovalGroupPayload,
): Promise<MutationResult> {
  try {
    const response = await fetchData<ApiEnvelope>(
      `${authBaseUrl()}/api/v1/Approvals/create-approval-group`,
      {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return mapMutation(response, "Approval group created");
  } catch (error: unknown) {
    console.error("CreateApprovalGroupAction error:", error);
    return mutationError(error);
  }
}

/** Was incorrectly named CreateApprovalLevelPayload before */
export async function CreateApprovalLevelAction(
  payload: CreateApprovalLevelPayload,
): Promise<MutationResult> {
  try {
    const response = await fetchData<ApiEnvelope>(
      `${authBaseUrl()}/api/v1/Approvals/create-approval-level`,
      {
        method: "POST",
        headers: jsonHeaders(),
        body: JSON.stringify(payload),
      },
    );
    return mapMutation(response, "Approval level created");
  } catch (error: unknown) {
    console.error("CreateApprovalLevelAction error:", error);
    return mutationError(error);
  }
}

/** @deprecated Use CreateApprovalLevelAction */
export const CreateApprovalLevelPayload = CreateApprovalLevelAction;