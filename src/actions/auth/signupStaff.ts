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
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (!BASE_URL) {
      throw new Error('API URL not configured');
    }

    const endpoint = `${BASE_URL.replace(/\/$/, '')}/api/v1/Authentication/signup-staff`;
    const cleanCode = invitationCode.trim();

    let token = '';
    try {
      const cookieStore = await cookies();
      token = cookieStore.get('accessToken')?.value || '';
    } catch {
      // optional token — API can work without it
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Origin: APP_URL,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        invitationCode: cleanCode,
        password,
        confirmPassword,
      }),
    });

    const text = await response.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      return {
        statusCode: response.status,
        status: false,
        message: data.message || 'Invitation does not exist',
      };
    }

    let extractedEmail = data.data?.email;
    if (!extractedEmail && typeof data.message === 'string') {
      const emailMatch = data.message.match(
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
      );
      if (emailMatch) extractedEmail = emailMatch[0];
    }

    return {
      statusCode: response.status,
      status: true,
      message: data.message,
      data: {
        ...data.data,
        email: extractedEmail,
        invitationCode: cleanCode,
      },
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      status: false,
      message: error.message || 'Service unavailable',
    };
  }
};