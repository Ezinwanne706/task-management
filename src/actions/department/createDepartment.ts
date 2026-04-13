/* eslint-disable @typescript-eslint/no-explicit-any */
// actions/department/createDepartment.ts

'use server';

import { fetchData } from '../../utils/fetchData';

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

		const response = await fetchData<CreateDepartmentResponse>(endpoint, {
			method: 'POST',
			body: JSON.stringify(payload),
		});

		if (!response) {
			throw new Error('No response received from server');
		}

		if (!response.status) {
			throw new Error(response.message || 'Failed to create department');
		}

		console.log('✅ Department created successfully:', response.data);
		return response;
	} catch (error: any) {
		console.error('❌ Create department error:', error);
		throw new Error(error.message || 'Failed to create department');
	}
};