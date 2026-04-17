/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { fetchData } from '@/utils/fetchData';

export interface SignupResponse {
    statusCode: number;
    status: boolean;
    message: string;
    data?: any;
}

export const signupStaff = async (
    invitationCode: string,
    password: string,
    confirmPassword: string
): Promise<SignupResponse> => {
    try {
        const BASE_URL =
			process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL ??
			'https://protrack-reporting.staging.redpay.africa';
        const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;

        const cleanCode = invitationCode.trim();

        console.log('📡 SENDING TO AUTH SERVICE:', endpoint);

        const response = await fetchData<SignupResponse>(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                invitationCode: cleanCode,
                password: password,
                confirmPassword: confirmPassword,
            }),
        });

        // FIX: If response is null, throw an error to trigger the catch block
        // This satisfies TypeScript's requirement that we always return a SignupResponse
        if (!response) {
            return {
                statusCode: 500,
                status: false,
                message: 'No response received from the server.'
            };
        }

        return response;
    } catch (error: any) {
        console.error('❌ BACKEND REJECTION:', error.message);
        
        return {
            statusCode: 400,
            status: false,
            message: error.message || 'Invitation not found by Auth service'
        };
    }
};