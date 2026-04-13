// actions/organization/createOrganization.ts

'use server';

import { fetchData } from '../../utils/fetchData';
import Cookies from 'js-cookie';

export interface CreateOrganizationPayload {
	businessName: string;
	contactEmail: string;
	contactPhoneNumber: string;
}

export interface CreateOrganizationResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: {
		organizationId: string;
		organizationName: string;
	} | null;
}

export const createOrganization = async (
	payload: CreateOrganizationPayload,
): Promise<CreateOrganizationResponse> => {
	try {
		console.log('🏢 Creating organization:', payload.businessName);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/create-organisation`;
		console.log('📍 Endpoint:', endpoint);

		// Use fetchData - this will automatically add Bearer token from cookies
		const response = await fetchData<CreateOrganizationResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Organization creation failed');
		}

		// Store organization info in cookies and localStorage
		if (typeof window !== 'undefined' && response.data) {
			Cookies.set('organizationId', response.data.organizationId, {
				expires: 7,
				secure: true,
				sameSite: 'lax',
				path: '/',
			});
			Cookies.set('organizationName', response.data.organizationName, {
				expires: 7,
				secure: true,
				sameSite: 'lax',
				path: '/',
			});

			localStorage.setItem('organizationId', response.data.organizationId);
			localStorage.setItem('organizationName', response.data.organizationName);
			localStorage.setItem('businessName', payload.businessName);

			// Update userData with organization info
			const userDataStr = localStorage.getItem('userData');
			if (userDataStr) {
				const userData = JSON.parse(userDataStr);
				userData.organizationId = response.data.organizationId;
				userData.organizationName = response.data.organizationName;
				localStorage.setItem('userData', JSON.stringify(userData));
			}
		}

		console.log('✅ Organization created successfully');
		return response;
	} catch (error: any) {
		console.error('❌ Create organization error:', error);

		if (error.message?.includes('timeout')) {
			throw new Error('Request timeout. Please check your connection.');
		}
		if (error.message?.includes('Failed to fetch')) {
			throw new Error('Network error. Cannot reach server.');
		}
		if (error.message?.includes('Unauthorized')) {
			throw new Error('Session expired. Please login again.');
		}

		throw error;
	}
};