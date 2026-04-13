/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/auth/inviteUser.ts

'use server';

import { cookies } from 'next/headers';

const INVITE_ORG_ID = 'OR-ASK0241SCP0HTF';

export const inviteUser = async (payload: any): Promise<any> => {
	try {
		const cookieStore = await cookies();

		// Get token from cookie
		let token: string | null | undefined =
			cookieStore.get('accessToken')?.value;

		// Also try to get from localStorage via the request (for client-side)
		if (!token && typeof window !== 'undefined') {
			token = localStorage.getItem('accessToken');
		}

		console.log('🔑 Token found:', !!token);
		console.log(
			'🔑 Token preview:',
			token ? `${token.substring(0, 50)}...` : 'No token',
		);

		if (!token) {
			throw new Error('No access token found. Please log in again.');
		}

		if (!payload.roleId) {
			throw new Error('RoleId is required. Please select a role.');
		}

		if (!payload.departmentId) {
			throw new Error('DepartmentId is required. Please select a department.');
		}

		// Format phone number
		let phoneNumber = payload.phoneNumber;
		phoneNumber = phoneNumber.replace(/\s/g, '');
		if (phoneNumber.startsWith('0') && phoneNumber.length === 10) {
			phoneNumber = '+234' + phoneNumber.slice(1);
		}
		if (!phoneNumber.startsWith('+')) {
			phoneNumber = '+' + phoneNumber;
		}

		const requestBody = {
			firstName: payload.firstName,
			lastName: payload.lastName,
			email: payload.email,
			phoneNumber: phoneNumber,
			organizationId: INVITE_ORG_ID,
			departmentId: payload.departmentId,
			roleId: payload.roleId,
		};

		console.log(
			'📧 Final invite payload:',
			JSON.stringify(requestBody, null, 2),
		);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;
		console.log('📍 Endpoint:', endpoint);

		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify(requestBody),
		});

		console.log('📡 Response status:', response.status);

		const responseText = await response.text();
		console.log('📡 Response body:', responseText || '(empty)');

		let data;
		try {
			data = responseText ? JSON.parse(responseText) : {};
		} catch (parseError) {
			console.error('Failed to parse response:', parseError);
			data = { message: responseText || 'Empty response from server' };
		}

		if (!response.ok) {
			// Handle specific status codes
			if (response.status === 401) {
				throw new Error('Your session has expired. Please log in again.');
			}
			if (response.status === 403) {
				throw new Error('You do not have permission to invite users.');
			}
			const errorMsg = data.message || data.error || `HTTP ${response.status}`;
			console.error('Server error:', {
				status: response.status,
				message: errorMsg,
			});
			throw new Error(errorMsg);
		}

		if (data.status === false) {
			throw new Error(data.message || 'Invitation failed');
		}

		console.log('✅ Invite successful!');
		return data;
	} catch (error: any) {
		console.error('❌ Invite error:', error.message);
		throw error;
	}
};
