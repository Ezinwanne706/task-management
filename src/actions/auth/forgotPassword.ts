/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '@/utils/fetchData';
export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: string;
}

export const forgotPassword = async (email: string): Promise<ForgotPasswordResponse> => {
  try {
    console.log('🔐 Forgot Password Request for:', email);

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Please enter a valid email address');
    }

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    
    if (!BASE_URL) {
      throw new Error('Authentication API base URL not configured');
    }

    const endpoint = `${BASE_URL}/api/v1/Authentication/forgot-password`;
    console.log('📍 Endpoint:', endpoint);

    const payload: ForgotPasswordPayload = { email };

    // Use fetchData - public endpoint, skip auth
    const response = await fetchData<ForgotPasswordResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response) {
      throw new Error('No response received from server');
    }

    console.log('✅ Forgot password request successful');
    return response;

  } catch (error: any) {
    console.error('❌ Forgot password error:', error);
    
    if (error.message?.includes('timeout')) {
      throw new Error('Request timeout. Please check your connection.');
    }
    if (error.message?.includes('Failed to fetch')) {
      throw new Error('Network error. Cannot reach server.');
    }
    
    throw error;
  }
};