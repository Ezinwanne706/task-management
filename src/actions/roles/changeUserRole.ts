import Cookies from "js-cookie";

export interface ChangeUserRolePayload {
  oldRoleId: string;
  newRoleId: string;
  userId: string;
  orgId: string;
}

export async function changeUserRole(values: ChangeUserRolePayload) {
  const BASE_URL = (
    process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL || ""
  ).replace(/\/+$/, "");

  if (!BASE_URL) {
    throw new Error("Authentication API base URL is not configured");
  }

  if (!values.userId?.trim()) {
    throw new Error("User ID is required");
  }
  if (!values.oldRoleId?.trim()) {
    throw new Error(
      "Current role could not be determined. Refresh the profile and try again.",
    );
  }
  if (!values.newRoleId?.trim()) {
    throw new Error("New role is required");
  }
  if (!values.orgId?.trim()) {
    throw new Error("Organization ID is required");
  }
  if (values.oldRoleId === values.newRoleId) {
    throw new Error("User already has this role");
  }

  const token = Cookies.get("accessToken");
  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  const endpoint = `${BASE_URL}/api/v1/UserManagement/role/change-user-role`;

  const body = {
    userId: values.userId.trim(),
    oldRoleId: values.oldRoleId.trim(),
    newRoleId: values.newRoleId.trim(),
    orgId: values.orgId.trim(),
  };

  const response = await fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let data: {
    status?: boolean;
    statusCode?: number;
    message?: string;
    data?: unknown;
  } | null = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      /* non-JSON */
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.message || text || `Failed to change role (${response.status})`,
    );
  }

  if (data && data.status === false) {
    throw new Error(data.message || "Failed to change role");
  }

  return data;
}