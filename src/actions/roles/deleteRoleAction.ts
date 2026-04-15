/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/deleteRoleAction.ts

'use server';

import { fetchData } from '@/utils/fetchData';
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

		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/delete-role/${roleId}`;
		console.log('📍 Deleting role:', endpoint);

		const response = await fetchData<{
			status: boolean;
			message: string;
		}>(endpoint, {
			method: 'DELETE',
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
				message: response.message || 'Failed to delete role',
			};
		}

		return {
			success: true,
			status: true,
			message: response.message || 'Role deleted successfully',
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