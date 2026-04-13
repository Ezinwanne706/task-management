/* eslint-disable @typescript-eslint/no-explicit-any */


'use server';

import { fetchData } from '@/utils/fetchData';

export interface VerifyEmailPayload {
	email: string;
	token: string;
}

export interface VerifyEmailResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: null;
}

export const verifyEmail = async (
	email: string,
	token: string,
): Promise<VerifyEmailResponse> => {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/verify-email`;
		console.log('📍 Verifying email:', email);

		const payload: VerifyEmailPayload = { email, token };

		const response = await fetchData<VerifyEmailResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Invalid verification code');
		}

		console.log('✅ Email verified successfully');
		return response;
	} catch (error: any) {
		console.error('❌ Verify email error:', error);
		throw error;
	}
};