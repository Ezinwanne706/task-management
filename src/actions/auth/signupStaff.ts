/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/auth/signupStaff.ts

'use server';

import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';

export interface SignupStaffPayload {
	invitationCode: string;
	password: string;
	confirmPassword: string;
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
	confirmPassword: string,
): Promise<SignupStaffResponse> => {
	try {
		console.log('📝 Signing up staff with invitation:', invitationCode);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;
		console.log('📍 Endpoint:', endpoint);

		const payload: SignupStaffPayload = {
			invitationCode,
			password,
			confirmPassword,
		};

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

		console.log('✅ Staff signup completed');
		return response;
	} catch (error: any) {
		console.error('❌ Staff signup error:', error);
		throw error;
	}
};