/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/updateRoleAction.ts

'use server';

import { cookies } from 'next/headers';

export interface UpdateRolePayload {
	roleId: string;
	name: string;
}

export interface UpdateRoleResponse {
	success: boolean;
	status: boolean;
	message: string;
}

export async function updateRoleAction(payload: UpdateRolePayload): Promise<UpdateRoleResponse> {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		
		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;
		const orgId = cookieStore.get('organizationId')?.value || 'O-8MK40T3K62';
		const orgName = "REDPAY";

		if (!token) {
			throw new Error('No access token found');
		}

		// FIXED: API expects orgName field
		const requestBody = {
			orgId: orgId,
			orgName: orgName,
			roleId: payload.roleId,
			name: payload.name.toUpperCase(),
		};

		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/update-role`;
		console.log('📍 Updating role:', endpoint);
		console.log('📦 Request body:', requestBody);

		const response = await fetch(endpoint, {
			method: 'PUT',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`,
			},
			body: JSON.stringify(requestBody),
		});

		const data = await response.json();
		console.log('📡 Update role response:', data);

		if (!response.ok) {
			return {
				success: false,
				status: false,
				message: data.message || 'Failed to update role',
			};
		}

		if (data.status === true) {
			return {
				success: true,
				status: true,
				message: data.message || 'Role updated successfully',
			};
		}

		return {
			success: false,
			status: false,
			message: data.message || 'Failed to update role',
		};
	} catch (error: any) {
		console.error('Update role error:', error);
		return {
			success: false,
			status: false,
			message: error.message || 'Failed to update role',
		};
	}
}