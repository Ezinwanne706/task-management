/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/department/createDepartment.ts

'use server';

import { cookies } from 'next/headers';

export interface CreateDepartmentPayload {
	departmentName: string;
	description?: string;
}

export interface CreateDepartmentResponse {
	statusCode: number;
	status: boolean;
	message: string;
	data: {
		id: string;
		departmentName: string;
		description: string;
	};
}

export const createDepartment = async (
	departmentName: string,
	description?: string
): Promise<CreateDepartmentResponse> => {
	try {
		console.log('📁 Creating department:', departmentName);

		// Get token from cookies
		const cookieStore = await cookies();
		const token = cookieStore.get('accessToken')?.value;

		if (!token) {
			throw new Error('No access token found. Please log in again.');
		}

		const BASE_URL = process.env.NEXT_PUBLIC_TASKS_API_BASE_URL;

		if (!BASE_URL) {
			throw new Error('Tasks API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/departments`;
		console.log('📍 Endpoint:', endpoint);

		const payload: CreateDepartmentPayload = {
			departmentName,
			description: description || '',
		};

		const response = await fetch(endpoint, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'Authorization': `Bearer ${token}`,
			},
			body: JSON.stringify(payload),
		});

		const data = await response.json();
		console.log('📡 Create department response:', data);

		if (!response.ok) {
			throw new Error(data.message || 'Failed to create department');
		}

		if (!data.status) {
			throw new Error(data.message || 'Failed to create department');
		}

		console.log('✅ Department created successfully:', data.data);
		return data;
	} catch (error: any) {
		console.error('❌ Create department error:', error);
		throw new Error(error.message || 'Failed to create department');
	}
};