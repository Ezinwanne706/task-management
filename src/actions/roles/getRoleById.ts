/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/roles/getRoleById.ts

import { fetchData } from "@/utils/fetchData";

export interface RoleDetail {
	id: string;
	name: string;
	normalizedName: string;
	organizationId: string;
	isRestrictedRole: boolean;
	status: string;
	dateCreated: string;
	dateModified: string;
	createdAt: string;
	modifiedAt: string;
	isDeleted: boolean;
	permissionIds: string[];
	permissions: Permissions[];
}

export interface GetRoleByIdResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: RoleDetail;
}

interface Permissions {
	id: string;
	createdBy: string;
	modifiedBy: string;
	status: string;
	createdAt: string;
	modifiedAt: string;
	isDeleted: boolean;
	name: string;
	description: string;
	permissionCategoryId: string;
	permissionForUser: string;
}

export const getRoleById = async (
	roleId: string,
): Promise<RoleDetail | null> => {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

		if (!BASE_URL) {
			console.warn("Reporting API base URL not configured");
			return null;
		}

		const endpoint = `${BASE_URL}/api/v1/roles/${roleId}`;
		console.log("📍 Fetching role by ID:", roleId);

		const response = await fetchData<GetRoleByIdResponse>(endpoint, {
			method: "GET",
		});

		if (response?.status && response?.data) {
			console.log(`✅ Fetched role: ${response.data.name}`);
			return response.data;
		}

		return null;
	} catch (error: any) {
		console.error("❌ Get role by ID error:", error.message);
		return null;
	}
};
