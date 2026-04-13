/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/roles/createRole.ts

'use server';

import { cookies } from 'next/headers';

const INVITE_ORG_ID = 'OR-ASK0241SCP0HTF';

export const createRole = async (name: string): Promise<any> => {
	try {
		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;

		if (!token) {
			throw new Error('No access token found');
		}

		const payload = {
			orgId: INVITE_ORG_ID,
			name: name.toUpperCase(),
			permissions: [],
		};

		console.log('📦 Creating role for org:', INVITE_ORG_ID);
		console.log('📦 Role name:', name);

		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/create-role`;

		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`,
			},
			body: JSON.stringify(payload),
		});

		const data = await response.json();

		if (!response.ok) {
			throw new Error(data.message || 'Failed to create role');
		}

		console.log('✅ Role created:', data.data);
		return data;
	} catch (error: any) {
		console.error('❌ Create role error:', error.message);
		throw error;
	}
};