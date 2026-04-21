/* eslint-disable @typescript-eslint/no-explicit-any */

'use server';

import { cookies } from 'next/headers';

export interface SignupResponse {
    statusCode: number;
    status: boolean;
    message: string;
    data?: {
        email?: string;
        invitationCode?: string;
        [key: string]: any;
    };
}

export const signupStaff = async (
    invitationCode: string,
    password: string,
    confirmPassword: string,
): Promise<SignupResponse> => {
    try {
        const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

        if (!BASE_URL) {
            throw new Error('API URL not configured');
        }

        // Get token from cookies - THIS WAS MISSING!
        const cookieStore = await cookies();
        const token = cookieStore.get('accessToken')?.value;
        
        console.log('🔑 Token found:', !!token);

        const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;
        const cleanCode = invitationCode.trim();

        console.log('📡 SENDING TO AUTH SERVICE:', endpoint);
        console.log('📦 Payload:', {
            invitationCode: cleanCode,
            password: '***',
            confirmPassword: '***',
        });

        const headers: any = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };
        
        // Add authorization header if token exists
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({
                invitationCode: cleanCode,
                password: password,
                confirmPassword: confirmPassword,
            }),
        });

        const data = await response.json();
        console.log('📡 Response:', data);

        if (!response.ok) {
            return {
                statusCode: response.status,
                status: false,
                message: data.message || 'Signup failed',
            };
        }

        // Extract email from response
        const userEmail = data.data?.email || data.message;

        return {
            statusCode: response.status,
            status: data.status === true,
            message: data.message || 'Account created successfully',
            data: {
                email: userEmail,
                invitationCode: cleanCode,
                ...data.data,
            },
        };
    } catch (error: any) {
        console.error('❌ BACKEND REJECTION:', error.message);

        return {
            statusCode: 500,
            status: false,
            message: error.message || 'Network error. Please try again.',
        };
    }
};