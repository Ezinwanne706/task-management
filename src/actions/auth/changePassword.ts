/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
// import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';
import jwt from 'jsonwebtoken';

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: Array<{ code: string; description: string }>;
}

export const changePassword = async (
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<ChangePasswordResponse> => {
  try {
    // Validate inputs
    if (!currentPassword) {
      throw new Error('Current password is required');
    }
    if (!newPassword) {
      throw new Error('New password is required');
    }
    if (newPassword !== confirmPassword) {
      throw new Error('New password and confirmation do not match');
    }

    // Validate new password strength
    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      throw new Error('Password must be at least 8 characters with uppercase, lowercase, and numbers');
    }

    // Check if new password is different from current
    if (currentPassword === newPassword) {
      throw new Error('New password must be different from current password');
    }

    const payload: ChangePasswordPayload = {
      currentPassword,
      newPassword,
      confirmPassword,
    };

    console.log('🔐 Change Password Request:', { 
      currentPassword: '********',
      newPassword: '********',
      confirmPassword: '********'
    });

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    
    if (!BASE_URL) {
      throw new Error('Authentication API base URL not configured');
    }

    const endpoint = `${BASE_URL}/api/v1/Authentication/change-password`;
    console.log('📍 Endpoint:', endpoint);
    console.log('📦 Payload:', JSON.stringify(payload, null, 2));

    // Use fetch with explicit error handling to see exact API response
    const token = Cookies.get('accessToken');
    
    const response = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    console.log('📡 Response Status:', response.status);
    
    // Get response text for debugging
    const responseText = await response.text();
    console.log('📡 Response Body:', responseText);

    if (!response.ok) {
      // Try to parse error as JSON
      try {
        const errorData = JSON.parse(responseText);
        console.error('❌ API Error:', errorData);
        
        // Handle specific error messages from API
        if (errorData.message?.includes('current password') || errorData.message?.includes('Current password')) {
          throw new Error('Current password is incorrect');
        }
        if (errorData.message?.includes('match') || errorData.message?.includes('Match')) {
          throw new Error('New password and confirmation do not match');
        }
        if (errorData.message?.includes('same') || errorData.message?.includes('Same')) {
          throw new Error('New password must be different from current password');
        }
        
        throw new Error(errorData.message || `Failed to change password: ${response.status}`);
      } catch (parseError) {
        // If response is not JSON, use text
        throw new Error(responseText || `HTTP error! status: ${response.status}`);
      }
    }

    // Parse successful response
    const data = JSON.parse(responseText);
    console.log('✅ Password changed successfully');
    
    return data;

  } catch (error: any) {
    console.error('❌ Change password error:', error);
    
    if (error.message?.includes('Unauthorized') || error.message?.includes('401')) {
      throw new Error('Session expired. Please login again.');
    }
    if (error.message?.includes('timeout')) {
      throw new Error('Request timeout. Please check your connection.');
    }
    if (error.message?.includes('Failed to fetch')) {
      throw new Error('Network error. Cannot reach server.');
    }
    
    throw error;
  }
};

