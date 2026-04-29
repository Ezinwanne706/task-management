// /* eslint-disable @typescript-eslint/no-explicit-any */
// // src/actions/roles/updateRoleAction.ts

import Cookies from "js-cookie";

export interface UpdateRolePayload {
	roleId: string;
	orgName: string;
}

export interface UpdateRoleResponse {
	data?: any;
	status: boolean;
	message: string;
}

export async function updateRoleAction(
	payload: UpdateRolePayload,
): Promise<UpdateRoleResponse> {
	const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

	if (!BASE_URL) {
		throw new Error("Authentication API base URL not configured");
	}

	const token = Cookies.get("accessToken");
	const orgId = Cookies.get("organizationId");

	if (!token) {
		throw new Error("No access token found");
	}

	const requestBody = {
		orgId: orgId,
		roleId: payload.roleId,
		orgName: payload.orgName,
	};

	const endpoint = `${BASE_URL}/api/v1/UserManagement/role/update-role`;

	const response = await fetch(endpoint, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(requestBody),
	});

	// Safely parse — server may return empty body (e.g. 204 No Content)
	const data = await response.json();
	// const data = text ? JSON.parse(text) : {};

	console.log(data);

	if (!response.ok) {
		return {
			status: false,
			message: "An error occurred",
			data: data.data || null,
		};
	}

	return {
		status: true,
		message: "Role updated successfully",
		data: data.data || null,
	};
}
