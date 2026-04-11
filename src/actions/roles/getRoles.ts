/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/role/getRoles.ts

'use server';

import { fetchData } from '../../utils/fetchData';
import Cookies from 'js-cookie';

export interface Role {
	id: string;
	name: string;
	description?: string;
	permissions?: string[];
	organizationId: string;
}

export interface GetRolesResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: Role[];
}

// TODO: Replace with actual endpoint from Swagger
const GET_ROLES_ENDPOINT = '/api/v1/Role/list';

export const getRoles = async (organizationId?: string): Promise<Role[]> => {
	try {
		// If organizationId not provided, try to get from cookie
		let orgId = organizationId;

		if (!orgId && typeof window !== 'undefined') {
			orgId = Cookies.get('organizationId') || localStorage.getItem('organizationId') || undefined;
		}

		if (!orgId) {
			throw new Error('Organization ID not found');
		}

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}${GET_ROLES_ENDPOINT}?organizationId=${orgId}`;
		console.log('📍 Fetching roles for org:', orgId);

		const response = await fetchData<GetRolesResponse>(endpoint, {
			method: 'GET',
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Failed to fetch roles');
		}

		console.log(`✅ Fetched ${response.data?.length || 0} roles`);
		return response.data || [];
	} catch (error: any) {
		console.error('❌ Get roles error:', error);

		if (error.message?.includes('timeout')) {
			throw new Error('Request timeout. Please check your connection.');
		}
		if (error.message?.includes('Failed to fetch')) {
			throw new Error('Network error. Cannot reach server.');
		}

		throw error;
	}
};