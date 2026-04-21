/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

export interface VerifyEmailResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: any;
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
		console.log('📍 Verifying email:', endpoint);
		console.log('📧 Email:', email);
		console.log('🔑 Token:', token);

		// Make sure we're sending JSON properly
		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
			},
			body: JSON.stringify({
				email: email,
				token: token,
			}),
		});

		const data = await response.json();
		console.log('📡 Verify email response:', data);

		// Check if verification was successful
		// Your API returns message "Email address is confirmed" on success
		const isSuccess =
			data.message === 'Email address is confirmed' ||
			data.message?.includes('confirmed') ||
			data.status === true;

		return {
			statusCode: data.statusCode || response.status,
			status: isSuccess,
			message: data.message,
			data: data.data,
		};
	} catch (error: any) {
		console.error('❌ Verify email error:', error);
		return {
			statusCode: 500,
			status: false,
			message: error.message || 'Failed to verify email',
			data: null,
		};
	}
};
