/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/roles/getRoles.ts

'use server';

import { cookies } from 'next/headers';

export interface Role {
	id: string;
	name: string;
	organizationId: string;
}

// The invite organization ID
const INVITE_ORG_ID = 'OR-ASK0241SCP0HTF';

// Roles that work for invite
const FALLBACK_ROLES: Role[] = [
	{
		id: 'R-5PSWC38EFH',  // MANAGEMENT role
		name: 'MANAGEMENT',
		organizationId: INVITE_ORG_ID,
	},
	{
		id: 'R-PG65Z6XFAS',  // TEAM_LEAD role
		name: 'TEAM_LEAD',
		organizationId: INVITE_ORG_ID,
	},
];

export const getRoles = async (): Promise<Role[]> => {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

		if (!BASE_URL) {
			console.warn('Reporting API base URL not configured');
			return FALLBACK_ROLES;
		}

		// Fetch roles for the invite organization
		const endpoint = `${BASE_URL}/api/v1/roles?organizationId=${INVITE_ORG_ID}`;
		console.log('📍 Fetching roles for invite org:', INVITE_ORG_ID);
		
		const response = await fetch(endpoint, {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' },
		});

		if (response.ok) {
			const data = await response.json();
			if (data?.status && data?.data?.roles && data.data.roles.length > 0) {
				console.log(`✅ Fetched ${data.data.roles.length} roles`);
				return data.data.roles;
			}
		}

		console.log('No roles from API, using fallback roles');
		return FALLBACK_ROLES;
	} catch (error: any) {
		console.error('❌ Get roles error:', error.message);
		return FALLBACK_ROLES;
	}
};