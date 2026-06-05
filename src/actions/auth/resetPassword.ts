/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '../../utils/fetchData';
import {
	getDeviceDetails,
	getLocationWithFallback,
	getIpAddress,
} from '@/utils/deviceDetails';

export interface ResetPasswordPayload {
	email: string;
	newPassword: string;
	confirmPassword: string;  // ADDED: confirmPassword field
	token: string;
	ipAddress?: string;
	deviceDetails?: string;
	deviceLocation?: string;
}

export interface ResetPasswordResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data?: Array<{ code: string; description: string }>;
}

export const resetPassword = async (
	email: string,
	newPassword: string,
	confirmPassword: string,
	token: string,
): Promise<ResetPasswordResponse> => {
	try {
		// Validate inputs
		if (!email) {
			throw new Error('Email is required');
		}
		if (!newPassword) {
			throw new Error('New password is required');
		}
		if (!confirmPassword) {
			throw new Error('Confirm password is required');
		}
		if (newPassword !== confirmPassword) {
			throw new Error('Passwords do not match');
		}
		if (!token || token.length !== 6) {
			throw new Error('Please enter a valid 6-digit OTP');
		}

		// Validate password strength
		const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
		if (!passwordRegex.test(newPassword)) {
			throw new Error(
				'Password must be at least 8 characters with uppercase, lowercase, and numbers',
			);
		}

		// Get device details
		const deviceDetails = getDeviceDetails();
		const location = await getLocationWithFallback();
		const ipAddress = await getIpAddress();

		const payload: ResetPasswordPayload = {
			email,
			newPassword,
			confirmPassword,
			token,
			ipAddress: ipAddress || '0.0.0.0',
			deviceDetails: deviceDetails.platform || 'web',
			deviceLocation: location
				? `${location.latitude},${location.longitude}`
				: '0,0',
		};

		console.log('🔐 Reset Password Payload:', {
			...payload,
			newPassword: '********',
			confirmPassword: '********',
			token: '******',
		});

		const BASE_URL =
			process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL ??
			'https://protrack-reporting.staging.redpay.africa';
		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/reset-password`;

		// Use fetchData - public endpoint
		const response = await fetchData<ResetPasswordResponse>(endpoint, {
			method: 'PUT',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		return response;
	} catch (error: any) {
		if (error.message?.includes('OTP') || error.message?.includes('token')) {
			throw new Error('Invalid or expired verification code');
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