/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/updateRoleAction.ts

'use server';

import { fetchData } from '@/utils/fetchData';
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
		const orgId = cookieStore.get('organizationId')?.value || 'OR-ASK0241SCP0HTF';

		const requestBody = {
			orgId,
			roleId: payload.roleId,
			orgName: payload.name,
		};

		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/update-role`;
		console.log('📍 Updating role:', endpoint);

		const response = await fetchData<{
			status: boolean;
			message: string;
		}>(endpoint, {
			method: 'PUT',
			body: JSON.stringify(requestBody),
		});

		if (!response) {
			return {
				success: false,
				status: false,
				message: 'No response from server',
			};
		}

		if (!response.status) {
			return {
				success: false,
				status: false,
				message: response.message || 'Failed to update role',
			};
		}

		return {
			success: true,
			status: true,
			message: response.message || 'Role updated successfully',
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