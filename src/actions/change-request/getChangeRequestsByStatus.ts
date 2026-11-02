"use client";

import { getChangeRequests } from "./getChangeRequests";
import type { ChangeRequestResponse } from "./getChangeRequests";

type ApprovalStatus = "PENDING" | "APPROVED" | "DECLINED";

export async function getChangeRequestsByStatus(
  approvalStatus: ApprovalStatus,
  options?: {
    currentPage?: number;
    pageSize?: number;
    organizationId?: string;
  },
): Promise<{
  success: boolean;
  message: string;
  data?: ChangeRequestResponse;
}> {
  if (!approvalStatus) {
    return {
      success: false,
      message: "Approval status is required",
    };
  }

  return getChangeRequests({
    approvalStatus,
    currentPage: options?.currentPage ?? 1,
    pageSize: options?.pageSize ?? 50,
    organizationId: options?.organizationId,
  });
}