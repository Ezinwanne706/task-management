/* eslint-disable @typescript-eslint/no-unused-vars */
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
	invitationCode?: string,
): Promise<VerifyEmailResponse> => {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		/**
		 * We prioritize the invitation endpoint because your logs show
		 * the standard verify-email returning "User not found".
		 */
		const endpoint = `${BASE_URL}/api/v1/Authentication/verify-email`
			


		
		const body: any = {
			email: email,
			token: token,
		};
		console.log('🔍 Verifying email with body:', body);

		// If we have an invitation code (e.g., UI-HXM84XN6MRZM6Z), we include it.
		if (invitationCode) {
			body.invitationCode = invitationCode;
			body.inviteCode = invitationCode;
		}

			try {
				console.log(`📍 Testing: ${endpoint}`);

				const response = await fetch(endpoint, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Accept: 'application/json',
						Origin: 'http://localhost:3000', // Standard for local dev
					},
					body: JSON.stringify(body),
				});

				const text = await response.text();
				let data: any = {};

				if (text) {
					try {
						data = JSON.parse(text);
					} catch (e) {
						data = { message: text };
					}
				}

				console.log(`📡 Status: ${response.status} | Data:`, data);

				/**
				 * THE CRITICAL FIX:
				 * Your staging server sends a 200/201 but sometimes an empty {}.
				 * If response.ok is true, it is a SUCCESS.
				 */
				if (response.ok) {
					return {
						statusCode: response.status,
						status: true,
						message: data.message || 'Verification successful',
						data: data.data || null,
					};
				}

				

				// If we get a 400 that isn't "User not found" (like "Invalid OTP"), return that error.
				if (response.status === 400 && data.message) {
					return {
						statusCode: 400,
						status: false,
						message: data.message,
						data: null,
					};
				}
			} catch (err: any) {
				console.error(`❌ Connection error: ${endpoint}`, err.message);
			}


		return {
			statusCode: 400,
			status: false,
			message: 'Verification failed. Please ensure your OTP is correct.',
			data: null,
		};
	} catch (error: any) {
		console.error('❌ Verify email error:', error);
		return {
			statusCode: 500,
			status: false,
			message: error.message || 'Internal server error',
			data: null,
		};
	}
};
