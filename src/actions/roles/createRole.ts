/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/roles/createRole.ts

'use server';

import { cookies } from 'next/headers';

export interface CreateRoleResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: {
		id: string;
		organizationId: string;
		name: string;
	};
}

export async function createRole(
	roleName: string,
): Promise<CreateRoleResponse> {
	try {
		console.log('📝 Creating role:', roleName);

		// Get token from cookies
		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;

		if (!token) {
			throw new Error('No access token found. Please log in again.');
		}

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		// Get organization ID from cookies or use the one from your token
		const orgId = cookieStore.get('organizationId')?.value || 'O-8MK40T3K62';

		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/create-role`;
		console.log('📍 Endpoint:', endpoint);

		const payload = {
			orgId: orgId,
			name: roleName.toUpperCase().trim(),
			permissions: [
				{ permissionName: 'CAN_VIEW_TASK' },
				{ permissionName: 'CAN_CREATE_TASK' },
				{ permissionName: 'CAN_EDIT_TASK' },
				{ permissionName: 'CAN_COMPLETE_TASK' },
				{ permissionName: 'CAN_CREATE_COMMENT' },
				{ permissionName: 'CAN_UPLOAD_PROJECT_FILE' },
				{ permissionName: 'CAN_VIEW_REPORTS' },
				{ permissionName: 'CAN_MANAGE_TEAM' },
				{ permissionName: 'CAN_MANAGE_ROLES' },
				{ permissionName: 'CAN_MANAGE_ORGANIZATION' },
			],
		};

		console.log('📤 Sending payload:', JSON.stringify(payload, null, 2));

		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify(payload),
		});

		const data = await response.json();
		console.log('📡 Create role response:', data);

		if (!response.ok) {
			// Check if role already exists
			if (data.message?.includes('already exists')) {
				throw new Error(`Role "${roleName}" already exists`);
			}
			throw new Error(data.message || 'Failed to create role');
		}

		if (data.status === true) {
			console.log('✅ Role created successfully:', data.data);
			return data;
		}

		throw new Error(data.message || 'Failed to create role');
	} catch (error: any) {
		console.error('❌ Create role error:', error);
		throw new Error(error.message || 'Failed to create role');
	}
}
