// src/actions/roles/deleteRoleAction.ts
import Cookies from "js-cookie";

export interface DeleteRoleResponse {
  success: boolean;
  status: boolean;
  message: string;
  data?: unknown;
}

export async function deleteRoleAction(
  roleId: string,
): Promise<DeleteRoleResponse> {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const token = Cookies.get("accessToken");
    const orgId = Cookies.get("organizationId");

    if (!token) {
      throw new Error("No access token found");
    }
    if (!orgId) {
      return {
        success: false,
        status: false,
        message: "Organization ID not found. Please log in again.",
      };
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/delete-role/${roleId}`;

    const response = await fetch(endpoint, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ orgId }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        status: false,
        message: data.message || "Failed to delete role",
      };
    }

    if (response.status === 204 || data.status === true) {
      return {
        success: true,
        status: true,
        message: data.message || "Role deleted successfully",
      };
    }

    return {
      success: false,
      status: false,
      message: data.message || "Failed to delete role",
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to delete role";
    return {
      success: false,
      status: false,
      message,
    };
  }
}