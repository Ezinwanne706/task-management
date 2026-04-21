/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

export interface SendVerificationResponse {
	statusCode: number;
	status: boolean;
	message: string;
}

export const sendEmailVerification = async (
	email: string,
): Promise<SendVerificationResponse> => {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/send-email-verification`;
		console.log('📍 Sending OTP to:', endpoint);
		console.log('📧 Email:', email);

		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
			},
			body: JSON.stringify({ email }),
		});

		const data = await response.json();
		console.log('📡 Send OTP response:', data);

		return {
			statusCode: data.statusCode || response.status,
			status: data.status === true,
			message:
				data.message ||
				(data.status === true ? 'OTP sent successfully' : 'Failed to send OTP'),
		};
	} catch (error: any) {
		console.error('❌ Send OTP error:', error);
		return {
			statusCode: 500,
			status: false,
			message: error.message || 'Failed to send OTP',
		};
	}
};
