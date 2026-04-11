// actions/auth/signupStaff.ts

'use server';

import { fetchData } from '../../utils/fetchData';
import Cookies from 'js-cookie';

export interface SignupStaffPayload {
	invitationCode: string;
	password: string;
}

export interface SignupStaffResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: {
		userId: string;
		email: string;
		accessToken?: string;
		refreshToken?: string;
	} | null;
}

export const signupStaff = async (
	invitationCode: string,
	password: string,
): Promise<SignupStaffResponse> => {
	try {
		console.log('📝 Signing up staff with invitation code from URL:', invitationCode);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;
		console.log('📍 Endpoint:', endpoint);

		const payload: SignupStaffPayload = { invitationCode, password };

		const response = await fetchData<SignupStaffResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Signup failed');
		}

		// Store tokens if provided
		if (response.data?.accessToken && typeof window !== 'undefined') {
			Cookies.set('accessToken', response.data.accessToken, {
				expires: 7,
				secure: true,
				sameSite: 'lax',
				path: '/',
			});

			if (response.data.refreshToken) {
				Cookies.set('refreshToken', response.data.refreshToken, {
					expires: 7,
					secure: true,
					sameSite: 'lax',
					path: '/',
				});
			}

			localStorage.setItem('accessToken', response.data.accessToken);
			if (response.data.refreshToken) {
				localStorage.setItem('refreshToken', response.data.refreshToken);
			}
			localStorage.setItem('userEmail', response.data.email);
		}

		console.log('✅ Staff signup completed');
		return response;
	} catch (error: any) {
		console.error('❌ Staff signup error:', error);

		if (error.message?.includes('timeout')) {
			throw new Error('Request timeout. Please check your connection.');
		}
		if (error.message?.includes('Failed to fetch')) {
			throw new Error('Network error. Cannot reach server.');
		}

		throw error;
	}
};