// 

// src/actions/change-request/getChangeRequestsByProject.ts
"use client";

import { getChangeRequests } from "./getChangeRequests";
import type { ChangeRequestResponse } from "./getChangeRequests";

export async function getChangeRequestsByProject(
  projectId: string,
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
  if (!projectId) {
    return {
      success: false,
      message: "Project ID is required",
    };
  }

  return getChangeRequests({
    projectId,
    currentPage: options?.currentPage ?? 1,
    pageSize: options?.pageSize ?? 50,
    organizationId: options?.organizationId,
  });
}