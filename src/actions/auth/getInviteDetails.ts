'use server';

import { fetchData } from '@/utils/fetchData';

export interface UserInviteDetails {
	statusCode: number;
	message: string;
	status: boolean;
	data: {
		id: string;
		firstName: string;
		lastName: string;
		email: string;
		organizationId: string;
		inviteExpiryTime: string;
	};
}

export const getInviteDetails = async (code: string): Promise<UserInviteDetails | null> => {
	const BASE_URL = "https://protrack-reporting.staging.redpay.africa";
	try {
		if (!code || code === 'undefined') return null;

		const endpoint = `${BASE_URL}/api/v1/user-invites/${code}`;
		
		const response = await fetchData<UserInviteDetails>(endpoint, {
			method: 'GET',
			headers: { 'accept': 'application/json' },
			cache: 'no-store'
		});

		if (!response || !response.status) return null;
		return response;
	} catch (error) {
		console.error('❌ Fetch invite details error:', error);
		return null;
	}
};