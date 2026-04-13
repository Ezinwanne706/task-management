/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/departments/getDepartments.ts

'use server';

export interface Department {
	id: string;
	name: string;
	description?: string;
}

// The invite organization ID that works
const INVITE_ORG_ID = 'OR-ASK0241SCP0HTF';

// Fallback departments that work for invite
const FALLBACK_DEPARTMENTS: Department[] = [
	{
		id: 'DE-6YZ4J4SJ754FD5',
		name: 'Innovation',
		description: 'Innovation department for invite org',
	},
];

export async function getDepartments(): Promise<Department[]> {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

		if (!BASE_URL) {
			console.warn('Reporting API base URL not configured');
			return FALLBACK_DEPARTMENTS;
		}

		const endpoint = `${BASE_URL}/api/v1/departments?organizationId=${INVITE_ORG_ID}&currentPage=1&pageSize=100`;
		console.log('📍 Fetching departments for invite org:', INVITE_ORG_ID);
		
		const response = await fetch(endpoint, {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' },
		});

		if (response.ok) {
			const data = await response.json();
			if (data?.status && data?.data?.items && data.data.items.length > 0) {
				console.log(`✅ Fetched ${data.data.items.length} departments`);
				return data.data.items;
			}
		}

		console.log('No departments from API, using fallback departments');
		return FALLBACK_DEPARTMENTS;
	} catch (error: any) {
		console.error('❌ Get departments error:', error.message);
		return FALLBACK_DEPARTMENTS;
	}
}