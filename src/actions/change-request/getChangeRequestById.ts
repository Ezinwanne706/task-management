"use client";

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";
import { getUsersAction } from "@/actions/users/getAllUsers";

export interface ChangeRequestDetail {
  id: string;
  projectId: string;
  approvalLevelId?: string;
  typeOfChange: string;
  descOfPresent: string;
  justificationOfChange: string;
  assetToChange: string;
  newChangesRequired: string;
  benefitsOfChange: string | null;
  potentialRisk: string;
  impact: string;
  likelihoodOfRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  impactValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  mitigation: string;
  approvalStatus: "PENDING" | "APPROVED" | "DECLINED" | "DRAFT";
  approvedBy: string | null;
  approvedAt: string | null;
  declinedBy: string | null;
  declinedAt: string | null;
  declineReason: string | null;
  createdBy: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  status: string | null;
  risks: Array<{
    id: string;
    category: string;
    benefitOfChange: string;
  }>;
  projectName?: string;
}

interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: ChangeRequestDetail;
}

function extractUsersArray(usersRes: any): any[] {
  if (!usersRes) return [];
  const data = usersRes.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(usersRes.users)) return usersRes.users;
  if (Array.isArray(usersRes.items)) return usersRes.items;

  return [];
}

export async function getChangeRequestById(
  id: string,
): Promise<{ success: boolean; message: string; data?: ChangeRequestDetail }> {
  try {
    if (!id) {
      return {
        success: false,
        message: "Change request ID is required",
      };
    }

    const token = Cookies.get("accessToken");
    const BASE_URL =
      process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
      "https://protrack-reporting.staging.redpay.africa";

    const endpoint = `${BASE_URL}/api/v1/change-requests/${id}`;

    console.log("📤 Fetching change request by ID:", endpoint);

    const result = await fetchData<ApiResponse>(endpoint, {
      method: "GET",
      headers: {
        accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    console.log("📡 Response from fetchData:", result);

    if (!result) {
      return {
        success: false,
        message: "No response received from server",
      };
    }

    const isSuccess = result.status === true || result.statusCode === 200;

    if (!isSuccess) {
      return {
        success: false,
        message: result.message || "Failed to fetch change request",
      };
    }

    // Project name
    let projectName = result.data?.projectId || "Unknown Project";
    try {
      if (result.data?.projectId && token) {
        const projectUrl = `${BASE_URL}/api/v1/projects/${result.data.projectId}`;
        const projectResponse = await fetch(projectUrl, {
          method: "GET",
          headers: {
            accept: "*/*",
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        if (projectResponse.ok) {
          const projectData = await projectResponse.json();
          projectName =
            projectData?.data?.name ||
            projectData?.data?.title ||
            result.data.projectId;
        }
      }
    } catch (error) {
      console.warn("⚠️ Failed to fetch project name:", error);
    }

    // User name
    let createdByName = result.data?.createdBy || "Unknown User";
    try {
      const orgId = Cookies.get("organizationId");
      const createdBy =
        result.data?.createdBy ??
        (result.data as any)?.createdById ??
        (result.data as any)?.userId ??
        (result.data as any)?.requesterId ??
        (result.data as any)?.originatorId ??
        (result.data as any)?.modifiedBy;

      console.log("👤 Detail item keys:", Object.keys(result.data || {}));
      console.log("👤 Detail item sample:", result.data);
      console.log("👤 Resolve createdBy:", createdBy, "orgId:", orgId);

      if (orgId && createdBy) {
        const allUsers: any[] = [];

        for (const page of [1, 2]) {
          const usersRes = await getUsersAction({
            organizationId: orgId,
            pageSize: 100,
            currentPage: page,
          } as any);

          const batch = extractUsersArray(usersRes);
          allUsers.push(...batch);
          if (batch.length < 100) break;
        }

        console.log("👤 Total users loaded for name resolve:", allUsers.length);

        const matched = allUsers.find(
          (user: any) =>
            String(user.id) === String(createdBy) ||
            String(user.userId) === String(createdBy) ||
            String(user._id) === String(createdBy),
        );

        if (matched) {
          const fullName =
            `${matched.firstName || ""} ${matched.lastName || ""}`.trim();
          createdByName =
            fullName ||
            matched.fullName ||
            matched.name ||
            matched.username ||
            matched.email ||
            String(createdBy);
          console.log("✅ Matched user name:", createdByName);
        } else {
          console.warn("⚠️ No user match for createdBy:", createdBy);
          if (allUsers[0]) {
            console.log("👤 Sample user keys:", Object.keys(allUsers[0]));
            console.log("👤 Sample user id fields:", {
              id: allUsers[0].id,
              userId: allUsers[0].userId,
              _id: allUsers[0]._id,
            });
          }
        }
      }
    } catch (error) {
      console.warn("⚠️ Failed to resolve createdBy name:", error);
    }

    return {
      success: true,
      message: result.message || "Change request fetched successfully",
      data: {
        ...result.data,
        projectName,
        createdByName,
      },
    };
  } catch (error: any) {
    console.error("❌ Error fetching change request:", error);

    if (error.message === "Unauthorized") {
      return {
        success: false,
        message: "Your session has expired. Please login again.",
      };
    }

    return {
      success: false,
      message:
        error.message || "Failed to fetch change request. Please try again.",
    };
  }
}
