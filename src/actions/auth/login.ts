/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '../fetchData';
import Cookies from 'js-cookie';
import jwt from 'jsonwebtoken';

export interface LoginPayload {
  email: string;
  password: string;
  device: string;
  location: string;        // ← Required by backend
  ipAddress?: string;
}

export interface LoginResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error('Authentication API base URL not configured');
    }

    const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

    // Device info
    const device = typeof window !== 'undefined' 
      ? navigator.userAgent.substring(0, 100) 
      : 'web-server';

    // Location (fallback to safe default if can't get real location)
    const location = typeof window !== 'undefined' 
      ? `${navigator.language || 'en'}`   // simple fallback using language
      : 'unknown';

    const payload: LoginPayload = {
      email,
      password,
      device,
      location,                    // ← This fixes "The Location field is required"
      ipAddress: '0.0.0.0',        // optional - backend may accept default
    };

    console.log('🔐 Login Payload:', { 
      ...payload, 
      password: '********' 
    });

    const response = await fetchData<LoginResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (!response?.status) {
      throw new Error(response?.message || 'Login failed');
    }

    const { accessToken, refreshToken } = response.data;

    // Store tokens
    Cookies.set('accessToken', accessToken, { 
      expires: 7, 
      secure: true, 
      sameSite: 'lax',
      path: '/' 
    });

    Cookies.set('refreshToken', refreshToken, { 
      expires: 7, 
      secure: true, 
      sameSite: 'lax',
      path: '/' 
    });

    // Decode token to get user info
    const decoded: any = jwt.decode(accessToken);

    if (decoded) {
      const userData = {
        fullName: decoded.fullName || decoded.userName || email.split('@')[0],
        role: decoded.roleName || decoded.role || 'Team Member',
        email: decoded.email || email,
        organizationId: decoded.organizationId,
      };

      localStorage.setItem('userData', JSON.stringify(userData));
    }

    console.log('✅ Login successful');
    return response;

  } catch (error: any) {
    console.error('❌ Login error:', error);
    throw error;
  }
};