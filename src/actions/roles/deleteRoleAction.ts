/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/deleteRoleAction.ts

'use server';

import { cookies } from 'next/headers';

export interface DeleteRoleResponse {
	success: boolean;
	status: boolean;
	message: string;
}

export async function deleteRoleAction(roleId: string): Promise<DeleteRoleResponse> {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		
		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;
		const orgId = cookieStore.get('organizationId')?.value || 'O-8MK40T3K62';

		if (!token) {
			throw new Error('No access token found');
		}

		// FIXED: Delete role requires orgId in the request body
		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/delete-role/${roleId}`;
		console.log('📍 Deleting role:', endpoint);

		const response = await fetch(endpoint, {
			method: 'DELETE',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`,
			},
			body: JSON.stringify({ orgId: orgId }),
		});

		const data = await response.json();
		console.log('📡 Delete role response:', data);

		if (!response.ok) {
			return {
				success: false,
				status: false,
				message: data.message || 'Failed to delete role',
			};
		}

		if (response.status === 204 || data.status === true) {
			return {
				success: true,
				status: true,
				message: data.message || 'Role deleted successfully',
			};
		}

		return {
			success: false,
			status: false,
			message: data.message || 'Failed to delete role',
		};
	} catch (error: any) {
		console.error('Delete role error:', error);
		return {
			success: false,
			status: false,
			message: error.message || 'Failed to delete role',
		};
	}
}