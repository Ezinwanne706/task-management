/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/createRoleAction.ts

'use server';

import { fetchData } from '@/utils/fetchData';
import { cookies } from 'next/headers';

export interface CreateRolePayload {
	name: string;
	permissions: string[];
}

export interface CreateRoleResponse {
	success: boolean;
	status: boolean;
	message: string;
	data: {
		id: string;
		name: string;
		organizationId: string;
	};
}

export async function createRoleAction(payload: CreateRolePayload): Promise<CreateRoleResponse> {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		
		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;
		
		// Get orgId from cookie, don't hardcode
		let orgId = cookieStore.get('organizationId')?.value;
		
		// Only use fallback if absolutely necessary
		if (!orgId) {
			console.warn('No organization ID found in cookie');
			orgId = '';
		}

		const permissionsArray = payload.permissions.map(perm => ({ permissionName: perm }));

		const requestBody = {
			orgId,
			name: payload.name,
			permissions: permissionsArray,
		};

		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/create-role`;
		console.log('📍 Creating role:', endpoint);

		const response = await fetchData<{
			status: boolean;
			message: string;
			data: {
				id: string;
				name: string;
				organizationId: string;
			};
		}>(endpoint, {
			method: 'POST',
			body: JSON.stringify(requestBody),
		});

		if (!response) {
			return {
				success: false,
				status: false,
				message: 'No response from server',
				data: null as any,
			};
		}

		if (!response.status) {
			return {
				success: false,
				status: false,
				message: response.message || 'Failed to create role',
				data: null as any,
			};
		}

		return {
			success: true,
			status: true,
			message: response.message || 'Role created successfully',
			data: response.data,
		};
	} catch (error: any) {
		console.error('Create role error:', error);
		return {
			success: false,
			status: false,
			message: error.message || 'Failed to create role',
			data: null as any,
		};
	}
}