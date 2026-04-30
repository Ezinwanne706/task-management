/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/department/getDepartments.ts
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
		const orgId = cookieStore.get('organizationId')?.value || 'O-8MK40T3K62';

		if (!token) {
			console.warn('No token found');
			return [];
		}

		// Use REPORTING API base URL
		const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

		if (!BASE_URL) {
			console.warn('Reporting API base URL not configured');
			return [];
		}

		const endpoint = `${BASE_URL}/api/v1/departments?organizationId=${orgId}&pageSize=100`;
		console.log('📍 Fetching departments from:', endpoint);

		const response = await fetch(endpoint, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${token}`,
			},
			cache: 'no-store',
		});

		if (response.ok) {
			const data = await response.json();
			console.log('📡 Departments API response:', data);

			let departmentsArray = [];

			// Extract from data.data.departments (based on Swagger)
			if (data?.data?.departments && Array.isArray(data.data.departments)) {
				departmentsArray = data.data.departments;
			} else if (data?.departments && Array.isArray(data.departments)) {
				departmentsArray = data.departments;
			} else if (Array.isArray(data)) {
				departmentsArray = data;
			}

			const mappedDepartments = departmentsArray.map((dept: any) => ({
				id: dept.id,
				name: dept.name,
				description: dept.description || '',
			}));

			console.log(`✅ Fetched ${mappedDepartments.length} departments`);
			console.log(
				'Department names:',
				mappedDepartments.map((d: { name: any; }) => d.name),
			);

			return mappedDepartments;
		}

		return [];
	} catch (error: any) {
		console.error('❌ Get departments error:', error.message);
		return [];
	}
}
