/* eslint-disable @typescript-eslint/no-explicit-any */

'use server';

import { fetchData } from '../../utils/fetchData';


export interface SendVerificationPayload {
	email: string;
}

export interface SendVerificationResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data?: string;
}

export const sendEmailVerification = async (
	email: string,
): Promise<SendVerificationResponse> => {
	try {
		console.log('📧 Sending verification email to:', email);

		// Validate email format
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(email)) {
			throw new Error('Please enter a valid email address');
		}

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/send-email-verification`;
		console.log('📍 Endpoint:', endpoint);

		const payload: SendVerificationPayload = { email };

		// Use fetchData - public endpoint (no auth needed)
		const response = await fetchData<SendVerificationResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Failed to send verification email');
		}

		console.log('✅ Verification email sent successfully');
		return response;
	} catch (error: any) {
		console.error('❌ Send verification error:', error);

		if (error.message?.includes('timeout')) {
			throw new Error('Request timeout. Please check your connection.');
		}
		if (error.message?.includes('Failed to fetch')) {
			throw new Error('Network error. Cannot reach server.');
		}

		throw error;
	}
};