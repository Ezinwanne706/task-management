/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { cookies } from 'next/headers';

export interface Department {
	id: string;
	name: string;
	description?: string;
}

export async function getDepartments(): Promise<Department[]> {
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

		const endpoint = `${BASE_URL}/api/v1/departments?currentPage=1&pageSize=100`;
		console.log('📍 Fetching departments from:', endpoint);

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

			let departmentsArray = [];

			if (data?.status && data?.data?.items && Array.isArray(data.data.items)) {
				departmentsArray = data.data.items;
			} else if (data?.data && Array.isArray(data.data)) {
				departmentsArray = data.data;
			} else if (Array.isArray(data)) {
				departmentsArray = data;
			}

			console.log(`✅ Fetched ${departmentsArray.length} departments`);
			return departmentsArray;
		}

		return [];
	} catch (error: any) {
		console.error('❌ Get departments error:', error.message);
		return [];
	}
}