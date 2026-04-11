

'use server';

import { fetchData } from '../../utils/fetchData';

export interface VerifyEmailPayload {
	email: string;
	token: string;
}

export interface VerifyEmailResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data?: null;
}

export const verifyEmail = async (
	email: string,
	token: string,
): Promise<VerifyEmailResponse> => {
	try {
		console.log('🔐 Verifying email for:', email);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/verify-email`;
		console.log('📍 Endpoint:', endpoint);

		const payload: VerifyEmailPayload = { email, token };

		// Use fetchData - public endpoint (no auth needed)
		const response = await fetchData<VerifyEmailResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Invalid verification token');
		}

		console.log('✅ Email verified successfully');
		return response;
	} catch (error: any) {
		console.error('❌ Email verification error:', error);

		if (error.message?.includes('timeout')) {
			throw new Error('Request timeout. Please check your connection.');
		}
		if (error.message?.includes('Failed to fetch')) {
			throw new Error('Network error. Cannot reach server.');
		}

		throw error;
	}
};