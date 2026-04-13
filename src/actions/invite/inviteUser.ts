/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/auth/inviteUser.ts

'use server';

import { fetchData } from '../../utils/fetchData';
import Cookies from 'js-cookie';

export interface InviteUserPayload {
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	organizationId: string;
	departmentId: string;
	roleId: string;
}

export interface InviteUserResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: {
		id: string;
		firstName: string;
		lastName: string;
		email: string;
		organizationId: string;
		phoneNumber: string;
		organizationName: string;
		roleId: string;
		invitationCode?: string;
	} | null;
}

export const inviteUser = async (
	payload: Omit<InviteUserPayload, 'organizationId'>,
): Promise<InviteUserResponse> => {
	try {
		// Get organizationId from cookie
		let organizationId = '';

		if (typeof window !== 'undefined') {
			organizationId =
				Cookies.get('organizationId') ||
				localStorage.getItem('organizationId') ||
				'';
		}

		if (!organizationId) {
			throw new Error('Organization ID not found. Please log in again.');
		}

		const fullPayload: InviteUserPayload = {
			...payload,
			organizationId,
		};

		console.log('📧 Inviting user:', payload.email);
		console.log('📦 Using organizationId:', organizationId);
		console.log('📦 Full payload:', fullPayload);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;
		console.log('📍 Endpoint:', endpoint);

		const response = await fetchData<InviteUserResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(fullPayload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			// Handle specific error messages
			if (response.message?.includes('already been invited')) {
				throw new Error(
					'This user has already been invited. Please check your existing invitations.',
				);
			}
			if (response.message?.includes('already registered')) {
				throw new Error(
					'This user is already registered. Please ask them to login directly.',
				);
			}
			throw new Error(response.message || 'Failed to invite user');
		}

		console.log('✅ User invited successfully');
		return response;
	} catch (error: any) {
		console.error('❌ Invite user error:', error);
		throw error;
	}
};
