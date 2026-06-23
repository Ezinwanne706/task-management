/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/users/editUser.ts
'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

interface EditUserPayload {
    userId: string;
    firstName: string;
    lastName: string;
    phone: string;
}

interface EditUserResponse {
    status: boolean;
    statusCode: number;
    message: string;
    data?: any;
}

export async function editUser(payload: EditUserPayload): Promise<EditUserResponse> {
    try {
        console.log('🔍 editUser called with payload:', JSON.stringify(payload, null, 2));
        
        const BASE_URL = 'https://protrack-auth-service.staging.redpay.africa';
        
        const cookieStore = await cookies();
        const token = cookieStore.get('accessToken')?.value;
        
        console.log('🔑 Token exists:', !!token);
        
        if (!token) {
            return {
                status: false,
                statusCode: 401,
                message: 'Authentication required. Please login again.',
            };
        }

        // Validate userId
        if (!payload.userId) {
            console.error('❌ No userId in payload');
            return {
                status: false,
                statusCode: 400,
                message: 'User ID is required. Please logout and login again.',
            };
        }

        const endpoint = `${BASE_URL}/api/v1/UserManagement/user/edit`;
        
        // IMPORTANT: The request body must match exactly what the API expects
        const requestBody = {
            userId: payload.userId,
            firstName: payload.firstName,
            lastName: payload.lastName,
            phone: payload.phone || '08000000000', // Ensure phone is always provided
        };

        console.log('📤 Endpoint:', endpoint);
        console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));

        const response = await fetch(endpoint, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(requestBody),
        });

        console.log('📡 Response status:', response.status);

        const responseText = await response.text();
        console.log('📡 Response body:', responseText);

        if (!response.ok) {
            let errorMessage = `HTTP error! status: ${response.status}`;
            try {
                const errorData = JSON.parse(responseText);
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch {
                errorMessage = responseText || errorMessage;
            }
            throw new Error(errorMessage);
        }

        const data = JSON.parse(responseText);
        console.log('✅ Success response:', data);
        
        revalidatePath('/dashboard/settings');
        revalidatePath('/dashboard');
        
        return {
            status: true,
            statusCode: 200,
            message: 'Profile updated successfully',
            data: data?.data || data,
        };
    } catch (error: any) {
        console.error('❌ Error editing user:', error);
        return {
            status: false,
            statusCode: 500,
            message: error.message || 'Failed to update profile',
        };
    }
}