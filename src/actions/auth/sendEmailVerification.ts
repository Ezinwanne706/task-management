/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { fetchData } from '@/utils/fetchData';

export interface SendVerificationResponse {
    statusCode: number;
    status: boolean;
    message: string;
}

export const sendEmailVerification = async (email: string): Promise<SendVerificationResponse> => {
    try {
        const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
        const endpoint = `${BASE_URL}/api/v1/Authentication/send-email-verification`;

        const response = await fetchData<SendVerificationResponse>(endpoint, {
            method: 'POST',
            body: JSON.stringify({ email }),
        });

        if (!response || !response.status) {
            throw new Error(response?.message || 'Failed to resend code.');
        }

        return response;
    } catch (error: any) {
        console.error('❌ Resend verification error:', error.message);
        throw error;
    }
};