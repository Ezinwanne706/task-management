// src/actions/permissions.actions.ts

import Cookies from "js-cookie";

const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

interface Permission {
	permissionName: string;
}

interface RemovePermissionsPayload {
	roleId: string;
	organizationId: string | null;
	permissions: Permission[];
}

interface RemovePermissionsResponse {
	status: boolean;
	message: string;
	data?: any;
}

export async function removePermissions(
	payload: RemovePermissionsPayload,
): Promise<RemovePermissionsResponse> {
	try {
		const token = Cookies.get("accessToken");

		const response = await fetch(
			`${BASE_URL}/api/v1/UserManagement/role/remove-permission`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(payload),
			},
		);

		const data = await response.json();

		if (!response.ok) {
			return {
				status: false,
				message:
					data?.message || `Request failed with status ${response.status}`,
			};
		}

		return {
			status: true,
			message: data?.message || "Permissions added successfully",
			data: data?.data ?? data,
		};
	} catch (err: any) {
		console.error("❌ addPermissionsAction error:", err);
		return {
			status: false,
			message: err?.message || "An unexpected error occurred",
		};
	}
}
