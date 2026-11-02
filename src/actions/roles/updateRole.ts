// src/actions/roles/updateRole.ts
import Cookies from "js-cookie";

export interface UpdateRolePayload {
  roleId: string;
  name: string;
}

export const updateRole = async (payload: UpdateRolePayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    throw new Error("Authentication API base URL is not configured");
  }

  const orgId = Cookies.get("organizationId");
  const token = Cookies.get("accessToken");

  if (!token) {
    throw new Error("No access token found");
  }
  if (!orgId) {
    throw new Error("Organization ID not found. Please log in again.");
  }

  const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/update-role`;

  const requestBody = {
    orgId,
    roleId: payload.roleId,
    name: payload.name.toUpperCase(),
  };

  const response = await fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestBody),
  });

  let data: { message?: string; data?: unknown } | null = null;
  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    const text = await response.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }
  }

  if (!response.ok) {
    throw new Error(data?.message || `HTTP error! status: ${response.status}`);
  }

  return {
    status: true,
    statusCode: response.status,
    message: data?.message || "Role updated successfully",
    data: data?.data || null,
  };
};