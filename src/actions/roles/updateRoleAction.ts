/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/updateRoleAction.ts

import Cookies from "js-cookie";

export interface UpdateRolePayload {
	roleId: string;
	orgName: string;     // Consider renaming this to 'name' later if possible
}

export interface UpdateRoleResponse {
	success: boolean;
	status: boolean;
	message: string;
	data?: any;
}

export async function updateRoleAction(
	payload: UpdateRolePayload,
): Promise<UpdateRoleResponse> {
	const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

	if (!BASE_URL) {
		throw new Error("Authentication API base URL not configured");
	}

	const token = Cookies.get("accessToken");
	const orgId = Cookies.get("organizationId") || 'O-8MK40T3K62';

	if (!token) {
		return {
			success: false,
			status: false,
			message: "No access token found",
		};
	}

	const requestBody = {
		orgId,
		roleId: payload.roleId,
		orgName: payload.orgName,     // or 'name' depending on backend expectation
	};

	const endpoint = `${BASE_URL}/api/v1/UserManagement/role/update-role`;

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

		console.log("📡 Update Role Response:", data);

		if (!response.ok) {
			return {
				success: false,
				status: false,
				message: data.message || "Failed to update role",
				data: data.data || null,
			};
		}

		// Success case
		return {
			success: true,
			status: true,
			message: data.message || "Role updated successfully",
			data: data.data || null,
		};

	} catch (error: any) {
		console.error("❌ Update Role Error:", error);
		return {
			success: false,
			status: false,
			message: error.message || "An unexpected error occurred while updating role",
		};
	}
}