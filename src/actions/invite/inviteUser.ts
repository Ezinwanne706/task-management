/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/invite/inviteUser.ts

'use server';

import { cookies } from 'next/headers';

export interface InviteUserResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: any;
}

// ✅ HARDCODE THE CORRECT ORGANIZATION ID (where roles exist)
const CORRECT_ORG_ID = 'OR-ASK0241SCP0HTF';

// ✅ CONFIRMED WORKING ROLE IDs
const VALID_ROLE_IDS = {
	MANAGEMENT: 'R-5PSWC38EFH',
	TEAM_LEAD: 'R-PG65Z6XFAS',
};

function formatPhoneNumber(phone: string): string {
	let cleaned = phone.replace(/\D/g, '');
	if (cleaned.startsWith('0') && cleaned.length === 10) {
		return '+234' + cleaned.slice(1);
	}
	if (cleaned.startsWith('234') && cleaned.length === 12) {
		return '+' + cleaned;
	}
	if (phone.startsWith('+') && phone.length >= 10) {
		return phone.replace(/\s/g, '');
	}
	if (cleaned.length === 10 && !cleaned.startsWith('0')) {
		return '+234' + cleaned;
	}
	if (!phone.startsWith('+')) {
		return '+' + cleaned;
	}
	return phone.replace(/\s/g, '');
}

export const inviteUser = async (
	payload: any
): Promise<InviteUserResponse> => {
	try {
		console.log('========== INVITE USER DEBUG START ==========');
		console.log('📌 Received payload:', JSON.stringify(payload, null, 2));

		let roleId = payload.roleId;
		console.log('📌 Original roleId:', roleId);
		
		// Map to valid role IDs
		if (roleId === 'R-PYX2FN80SN') {
			roleId = VALID_ROLE_IDS.TEAM_LEAD;
			console.log('🔄 Mapped to TEAM_LEAD:', roleId);
		} else if (roleId === 'R-5PSWC38EFH') {
			roleId = VALID_ROLE_IDS.MANAGEMENT;
			console.log('🔄 Using MANAGEMENT:', roleId);
		} else if (roleId === 'R-PG65Z6XFAS') {
			roleId = VALID_ROLE_IDS.TEAM_LEAD;
			console.log('🔄 Using TEAM_LEAD:', roleId);
		}
		
		if (!roleId) {
			roleId = VALID_ROLE_IDS.MANAGEMENT;
			console.log('🔄 Defaulting to MANAGEMENT:', roleId);
		}

		const formattedPhone = formatPhoneNumber(payload.phoneNumber);
		console.log('📞 Formatted phone:', formattedPhone);
		
		let token = '';
		
		try {
			const cookieStore = await cookies();
			const tokenCookie = cookieStore.get('accessToken');
			token = tokenCookie?.value || '';
			console.log('🔑 Token found:', !!token);
		} catch (cookieError) {
			console.log('Could not read cookies');
		}

		if (!token) {
			throw new Error('No access token found. Please log in again.');
		}

		// ✅ USE HARDCODED ORGANIZATION ID
		const organizationId = CORRECT_ORG_ID;
		console.log('📦 Using hardcoded Org ID:', organizationId);

		const fullPayload = {
			firstName: payload.firstName.toUpperCase(),
			lastName: payload.lastName.toUpperCase(),
			email: payload.email.toLowerCase(),
			phoneNumber: formattedPhone,
			organizationId: organizationId,
			departmentId: payload.departmentId,
			roleId: roleId,
		};

		console.log('📦 Final payload being sent:', JSON.stringify(fullPayload, null, 2));

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		
		if (!BASE_URL) {
			throw new Error('BASE_URL is not configured. Check your .env.local file');
		}
		
		const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;
		console.log('📍 Endpoint:', endpoint);
		console.log('📍 BASE_URL:', BASE_URL);

		let response;
		try {
			response = await fetch(endpoint, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`,
				},
				body: JSON.stringify(fullPayload),
			});
		} catch (fetchError: any) {
			console.error('❌ FETCH FAILED:', fetchError.message);
			throw new Error(`Network error: ${fetchError.message}. Please check if the API server is reachable.`);
		}

		const responseText = await response.text();
		console.log('📡 Response status:', response.status);
		console.log('📡 Raw response:', responseText);

		let data;
		try {
			data = JSON.parse(responseText);
		} catch (e) {
			console.error('Failed to parse JSON:', e);
			throw new Error(`Invalid response: ${responseText}`);
		}
		
		console.log('📡 Parsed response:', data);

		if (data.status === true) {
			console.log('✅ Invite successful!');
			console.log('========== INVITE USER DEBUG END ==========');
			return data;
		}

		console.error('❌ API returned error:', data.message);
		throw new Error(data.message || 'Failed to invite user');
		
	} catch (error: any) {
		console.error('❌ Invite error:', error);
		console.log('========== INVITE USER DEBUG END ==========');
		throw error;
	}
};