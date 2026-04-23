/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/auth/createAccount.ts

'use server';

import { fetchData } from '../../utils/fetchData';

export interface CreateAccountPayload {
	adminFirstName: string;
	adminLastName: string;
	email: string;
	password: string;
	phoneNumber: string;
}

export interface CreateAccountResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: Array<{ code: string; description: string }> | null;
}

export const createAccount = async (
	payload: CreateAccountPayload,
): Promise<CreateAccountResponse> => {
	try {
		console.log('📝 Creating account for:', payload.email);

		const BASE_URL =
			process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL ??
			'https://protrack-reporting.staging.redpay.africa';
		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/create-account`;
		console.log('📍 Endpoint:', endpoint);

		// Use fetchData - public endpoint (no auth needed)
		const response = await fetchData<CreateAccountResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Account creation failed');
		}

		console.log('✅ Account created successfully');
		return response;
	} catch (error: any) {
		console.error('❌ Create account error:', error);

		if (error.message?.includes('Email address is already taken')) {
			throw new Error(
				'This email is already registered. Please use a different email or login.',
			);
		}
		if (error.message?.includes('timeout')) {
			throw new Error('Request timeout. Please check your connection.');
		}
		if (error.message?.includes('Failed to fetch')) {
			throw new Error('Network error. Cannot reach server.');
		}

		throw error;
	}
};
