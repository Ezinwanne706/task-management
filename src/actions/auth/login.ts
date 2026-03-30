import { fetchData } from '@/utils/fetchData';
import { getDeviceDetails, getLocationWithFallback, getIpAddress } from '@/utils/deviceDetails';
import Cookies from 'js-cookie';
import jwt from 'jsonwebtoken';

export interface LoginPayload {
  email: string;
  password: string;
  ipAddress?: string;
  device?: string;
  location?: string;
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

export interface DecodedToken {
  userEmail?: string;
  userName?: string;
  organisationId?: string;
  [key: string]: unknown;
}

export const loginUser = async (
  email: string,
  password: string
): Promise<LoginResponse> => {

  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

    if (!BASE_URL) {
      throw new Error('API base URL not configured');
    }

    // Device info
    const deviceDetails = getDeviceDetails();
    const location = await getLocationWithFallback();
    const ipAddress = await getIpAddress();

    const payload: LoginPayload = {
      email,
      password,
      ipAddress: ipAddress || "0.0.0.0",
      device: deviceDetails.platform || "web",
      location: location
        ? `${location.latitude},${location.longitude}`
        : "0,0",
    };

    const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

    const response = await fetchData<LoginResponse>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuth: true, 
    });

    if (!response.status) {
      throw new Error(response.message);
    }
    const { accessToken, refreshToken } = response.data;
    Cookies.set('accessToken', accessToken, {
      expires: 7,
      secure: true,
      sameSite: 'lax',
      path: '/',
    });

    Cookies.set('refreshToken', refreshToken, {
      expires: 7,
      secure: true,
      sameSite: 'lax',
      path: '/',
    });

    // Decode token
    const decoded = jwt.decode(accessToken) as DecodedToken | null;

    if (decoded) {
      localStorage.setItem('userEmail', decoded.userEmail || email);
      localStorage.setItem('userName', decoded.userName || '');

      if (decoded.organisationId) {
        Cookies.set('organisationId', decoded.organisationId);
      }
    }

    return response;

  } catch (error: unknown) {
    if (error instanceof Error && error.message) {
      throw new Error(error.message);
    }

    throw new Error('Login failed');
  }
};










































































// /* eslint-disable @typescript-eslint/no-explicit-any */

// // import { getDeviceDetails, getLocationWithFallback, getIpAddress } from '@/utils/deviceDetails';
// // import Cookies from 'js-cookie';
// // import jwt from 'jsonwebtoken';

// // export interface LoginPayload {
// //   email: string;
// //   password: string;
// //   twoFactorToken?: string;
// //   ipAddress?: string;
// //   device?: string;
// //   location?: string;
// // }

// // export interface LoginResponse {
// //   statusCode: number;
// //   status: boolean;
// //   message: string;
// //   data: {
// //     accessToken: string;
// //     refreshToken: string;
// //   };
// // }

// // export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
// //   try {
// //     // Get device details
// //     const deviceDetails = getDeviceDetails();
// //     const location = await getLocationWithFallback();
// //     const ipAddress = await getIpAddress();

// //     const payload: LoginPayload = {
// //       email,
// //       password,
// //       twoFactorToken: "string",
// //       ipAddress: ipAddress || "0.0.0.0",
// //       device: deviceDetails.platform || "web",
// //       location: location ? `${location.latitude},${location.longitude}` : "0,0",
// //     };

// //     console.log('🔐 Login Payload:', { ...payload, password: '********' });

// //     const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
// //     const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

// //     const controller = new AbortController();
// //     const timeoutId = setTimeout(() => controller.abort(), 15000);

// //     const response = await fetch(endpoint, {
// //       method: 'POST',
// //       headers: {
// //         'Content-Type': 'application/json',
// //         'Accept': 'application/json',
// //       },
// //       body: JSON.stringify(payload),
// //       signal: controller.signal,
// //     });

// //     clearTimeout(timeoutId);

// //     const data = await response.json();

// //     if (!response.ok) {
// //       throw new Error(data.message || 'Login failed');
// //     }

// //     if (!data.status) {
// //       throw new Error(data.message || 'Login failed');
// //     }

// //     // Store tokens
// //     const accessToken = data.data.accessToken;
// //     const refreshToken = data.data.refreshToken;

// //     // Decode token to get user info
// //     const decodedToken: any = jwt.decode(accessToken);
    
// //     // Store tokens in cookies
// //     Cookies.set('accessToken', accessToken, {
// //       expires: 7,
// //       secure: true,
// //       sameSite: 'lax',
// //       path: '/',
// //     });

// //     Cookies.set('refreshToken', refreshToken, {
// //       expires: 7,
// //       secure: true,
// //       sameSite: 'lax',
// //       path: '/',
// //     });

// //     // Store user info
// //     if (decodedToken) {
// //       localStorage.setItem('userEmail', decodedToken.userEmail || email);
// //       localStorage.setItem('userName', decodedToken.userName || '');
// //       if (decodedToken.organisationId) {
// //         Cookies.set('organisationId', decodedToken.organisationId);
// //       }
// //     }

// //     console.log('✅ Login successful, token stored');
    
// //     return data;

// //   } catch (error: any) {
// //     console.error('❌ Login error:', error);
    
// //     if (error.name === 'AbortError') {
// //       throw new Error('Request timeout. Please check your connection.');
// //     }
// //     if (error.message.includes('Failed to fetch')) {
// //       throw new Error('Network error. Cannot reach authentication server.');
// //     }
    
// //     throw error;
// //   }
// // };

// import { fetchData } from '@/utils/fetchData';
// import { getDeviceDetails, getLocationWithFallback, getIpAddress } from '@/utils/deviceDetails';
// import Cookies from 'js-cookie';
// import jwt from 'jsonwebtoken';

// export interface LoginPayload {
//   email: string;
//   password: string;
//   twoFactorToken?: string;
//   ipAddress?: string;
//   device?: string;
//   location?: string;
// }

// export interface LoginResponse {
//   statusCode: number;
//   status: boolean;
//   message: string;
//   data: {
//     accessToken: string;
//     refreshToken: string;
//   };
// }

// export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
//   try {
//     // Get device details
//     const deviceDetails = getDeviceDetails();
//     const location = await getLocationWithFallback();
//     const ipAddress = await getIpAddress();

//     const payload: LoginPayload = {
//       email,
//       password,
//       twoFactorToken: "string",
//       ipAddress: ipAddress || "0.0.0.0",
//       device: deviceDetails.platform || "web",
//       location: location ? `${location.latitude},${location.longitude}` : "0,0",
//     };

//     // console.log('🔐 Login Payload:', { ...payload, password: '********' }); 

//     const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    
//     if (!BASE_URL) {
//       throw new Error('Authentication API base URL not configured');
//     }

//     const endpoint = `${BASE_URL}/api/v1/Authentication/login`;
//     console.log('📍 Endpoint:', endpoint);

//     // Use fetchData - public endpoint (no auth needed for login)
//     const response = await fetchData<LoginResponse>(endpoint, {
//       method: 'POST',
//       body: JSON.stringify(payload),
//     });

//     if (!response || !response.status) {
//       throw new Error(response?.message || "Something went wrong");
//     }
//       const responseData = response;

//     // Store tokens
//       const accessToken = String(responseData.data.accessToken);
//       const refreshToken = String(responseData.data.refreshToken);

//     // Decode token to get user info
//     const decodedToken: any = jwt.decode(accessToken);
    
//     // Store tokens in cookies
//     Cookies.set('accessToken', accessToken, {
//       expires: 7,
//       secure: true,
//       sameSite: 'lax',
//       path: '/',
//     });

//     Cookies.set('refreshToken', refreshToken, {
//       expires: 7,
//       secure: true,
//       sameSite: 'lax',
//       path: '/',
//     });

//     // Store user info
//     if (decodedToken) {
//       localStorage.setItem('userEmail', decodedToken.userEmail || email);
//       localStorage.setItem('userName', decodedToken.userName || '');
//       if (decodedToken.organisationId) {
//         Cookies.set('organisationId', decodedToken.organisationId);
//       }
//     }

//     console.log('✅ Login successful, token stored');
//     return response;

//   } catch (error: any) {
//     // console.error('❌ Login error:', error); 
    
//     if (error.message?.includes('timeout')) {
//       throw new Error(error?.message || 'Request timeout. Please check your connection.');
//     }
//     if (error.message?.includes('Failed to fetch')) {
//       throw new Error(error?.message || 'Network error. Cannot reach authentication server.');
//     }
    
//     throw error;
//   }
// };