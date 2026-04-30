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

        // FIXED: Use TASKS API base URL
        const BASE_URL = process.env.NEXT_PUBLIC_TASKS_API_BASE_URL;

        if (!BASE_URL) {
            console.warn('Tasks API base URL not configured');
            return [];
        }

        const endpoint = `${BASE_URL}/api/v1/departments?organizationId=${orgId}&pageSize=100`;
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
            console.log('📡 Departments API response:', data);

            let departmentsArray = [];

            if (Array.isArray(data)) {
                departmentsArray = data;
            } else if (data?.data && Array.isArray(data.data)) {
                departmentsArray = data.data;
            } else if (data?.items && Array.isArray(data.items)) {
                departmentsArray = data.items;
            }

            const mappedDepartments = departmentsArray.map((dept: any) => ({
                id: dept.id || dept.departmentId,
                name: dept.name || dept.departmentName,
                description: dept.description || '',
            }));

            console.log(`✅ Fetched ${mappedDepartments.length} departments`);
            return mappedDepartments;
        }

        return [];
    } catch (error: any) {
        console.error('❌ Get departments error:', error.message);
        return [];
    }
}