// src/actions/roles/updateRole.ts
import Cookies from "js-cookie";

export interface UpdateRolePayload {
	roleId: string;
	name: string;
}

export const updateRole = async (payload: UpdateRolePayload) => {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  const orgId = Cookies.get("organizationId") || 'O-8MK40T3K62';
  const orgName = "REDPAY";
  const token = Cookies.get("accessToken");

  const endpoint = `${BASE_URL}/api/v1/UserManagement/role/update-role`;

  const requestBody = {
    orgId: orgId,
    orgName: orgName,
    roleId: payload.roleId,
    name: payload.name.toUpperCase(),
  };

  console.log('📍 Updating role:', endpoint);
  console.log('📦 Request body:', requestBody);

  const response = await fetch(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(requestBody),
  });

  console.log('📡 Response status:', response.status);

  // Always try to parse JSON response
  let data = null;
  const contentType = response.headers.get("content-type");
  
  if (contentType && contentType.includes("application/json")) {
    const text = await response.text();
    console.log('📡 Response text:', text);
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.log('Failed to parse JSON');
      }
    }
  }

  if (!response.ok) {
    throw new Error(data?.message || `HTTP error! status: ${response.status}`);
  }

  // Return a consistent response structure that UI expects
  return {
    status: true,
    statusCode: response.status,
    message: data?.message || 'Role updated successfully',
    data: data?.data || null,
  };
};