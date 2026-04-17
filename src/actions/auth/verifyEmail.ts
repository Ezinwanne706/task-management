/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { fetchData } from '@/utils/fetchData';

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
		const BASE_URL =
			process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL ??
			'https://protrack-reporting.staging.redpay.africa';
		if (!BASE_URL)
			throw new Error('Authentication API base URL not configured');

		const endpoint = `${BASE_URL}/api/v1/Authentication/verify-email`;

		const response = await fetchData<VerifyEmailResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify({ email, token }),
		});

		if (!response || !response.status) {
			throw new Error(response?.message || 'Invalid verification code');
		}

		return response;
	} catch (error: any) {
		console.error('❌ Verify email error:', error);
		throw error;
	}
};
