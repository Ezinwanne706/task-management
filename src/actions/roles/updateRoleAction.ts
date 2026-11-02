// src/actions/roles/updateRoleAction.ts
import Cookies from "js-cookie";

export interface UpdateRolePayload {
  roleId: string;
  orgName: string;
}

export interface UpdateRoleResponse {
  success: boolean;
  status: boolean;
  message: string;
  data?: unknown;
}

export async function updateRoleAction(
  payload: UpdateRolePayload,
): Promise<UpdateRoleResponse> {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

  if (!BASE_URL) {
    throw new Error("Authentication API base URL is not configured");
  }

  const token = Cookies.get("accessToken");
  const orgId = Cookies.get("organizationId");

  if (!token) {
    return {
      success: false,
      status: false,
      message: "No access token found",
    };
  }
  if (!orgId) {
    return {
      success: false,
      status: false,
      message: "Organization ID not found. Please log in again.",
    };
  }

  const requestBody = {
    orgId,
    roleId: payload.roleId,
    orgName: payload.orgName,
  };

  const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/update-role`;

  try {
    const response = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        status: false,
        message: data.message || "Failed to update role",
        data: data.data || null,
      };
    }

    return {
      success: true,
      status: true,
      message: data.message || "Role updated successfully",
      data: data.data || null,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "An unexpected error occurred while updating role";
    return {
      success: false,
      status: false,
      message,
    };
  }
}