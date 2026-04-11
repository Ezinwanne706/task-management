// actions/role/createRole.ts

'use server';

import { fetchData } from '../../utils/fetchData';
import Cookies from 'js-cookie';

export interface CreateRolePayload {
	orgId: string;
	name: string;
	permissions: Array<{ permissionName: string }>;
}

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

export const createRole = async (
	name: string,
	permissions: string[] = []
): Promise<CreateRoleResponse> => {
	try {
		// Get organization ID from cookie or localStorage
		let orgId = '';
		if (typeof window !== 'undefined') {
			orgId = Cookies.get('organizationId') || localStorage.getItem('organizationId') || '';
		}

		if (!orgId) {
			throw new Error('Organization ID not found. Please log in again.');
		}

		// Transform permissions array to the format backend expects
		const permissionObjects = permissions.map(permissionName => ({ permissionName }));

		const payload: CreateRolePayload = {
			orgId,
			name,
			permissions: permissionObjects,
		};

		console.log('👤 Creating role:', name);
		console.log('📦 Payload:', payload);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/create-role`;
		console.log('📍 Endpoint:', endpoint);

		// Use your company's fetchData utility (automatically adds auth token)
		const response = await fetchData<CreateRoleResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Failed to create role');
		}

		console.log('✅ Role created successfully:', response.data);
		return response;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	} catch (error: any) {
		console.error('❌ Create role error:', error);
		throw new Error(error.message || 'Failed to create role');
	}
};