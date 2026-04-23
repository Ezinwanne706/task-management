/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/getRoles.ts

'use server';

import { cookies } from 'next/headers';

export interface Role {
	id: string;
	name: string;
	organizationId: string;
}

export const getRoles = async (): Promise<Role[]> => {
	try {
		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;

		if (!token) {
			console.warn('No token found');
			return [];
		}

		const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

		if (!BASE_URL) {
			console.warn('Reporting API base URL not configured');
			return [];
		}

		const endpoint = `${BASE_URL}/api/v1/roles`;
		console.log('📍 Fetching roles from:', endpoint);

		const response = await fetch(endpoint, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`,
			},
			cache: 'no-store',
		});

		if (response.ok) {
			const data = await response.json();
			console.log('📡 Full API Response:', JSON.stringify(data, null, 2));
			
			// CRITICAL FIX: The roles are in data.data.roles
			let rolesArray = [];

			// Check the correct structure from your logs
			if (data?.data?.roles && Array.isArray(data.data.roles)) {
				rolesArray = data.data.roles;
				console.log('✅ Extracted roles from data.data.roles');
			} 
			// Fallback for other possible structures
			else if (data?.data && Array.isArray(data.data)) {
				rolesArray = data.data;
				console.log('✅ Extracted roles from data.data');
			}
			else if (data?.roles && Array.isArray(data.roles)) {
				rolesArray = data.roles;
				console.log('✅ Extracted roles from data.roles');
			}
			else if (Array.isArray(data)) {
				rolesArray = data;
				console.log('✅ Extracted roles from direct array');
			}

			console.log(`📊 Found ${rolesArray.length} roles`);
			if (rolesArray.length > 0) {
				console.log('Role names:', rolesArray.map((r: { name: any; }) => r.name));
			}
			return rolesArray;
		}

		console.warn('Response not OK, status:', response.status);
		return [];
	} catch (error: any) {
		console.error('❌ Get roles error:', error.message);
		return [];
	}
};