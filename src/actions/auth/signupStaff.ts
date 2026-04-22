// /* eslint-disable @typescript-eslint/no-explicit-any */

// 'use server';

// import { cookies } from 'next/headers';

// export interface SignupResponse {
//     statusCode: number;
//     status: boolean;
//     message: string;
//     data?: {
//         email?: string;
//         invitationCode?: string;
//         [key: string]: any;
//     };
// }

// export const signupStaff = async (
//     invitationCode: string,
//     password: string,
//     confirmPassword: string,
// ): Promise<SignupResponse> => {
//     try {
//         const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

//         if (!BASE_URL) {
//             throw new Error('API URL not configured');
//         }

//         // Get token from cookies
//         const cookieStore = await cookies();
//         const token = cookieStore.get('accessToken')?.value;
        
//         console.log('🔑 Token found:', !!token);
//         if (token) {
//             console.log('🔑 Token preview:', token.substring(0, 50) + '...');
//         } else {
//             console.log('❌ No token found in cookies');
//         }

//         const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;
//         const cleanCode = invitationCode.trim();

//         console.log('📍 Endpoint:', endpoint);
//         console.log('📦 Invitation Code:', cleanCode);

//         const requestBody = {
//             invitationCode: cleanCode,
//             password: password,
//             confirmPassword: confirmPassword,
//         };

//         console.log('📦 Request body:', { ...requestBody, password: '***', confirmPassword: '***' });

//         const response = await fetch(endpoint, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'Accept': 'application/json',
//                 ...(token && { 'Authorization': `Bearer ${token}` }),
//             },
//             body: JSON.stringify(requestBody),
//         });

//         const data = await response.json();
//         console.log('📡 Response status:', response.status);
//         console.log('📡 Response data:', data);

//         if (!response.ok) {
//             return {
//                 statusCode: response.status,
//                 status: false,
//                 message: data.message || 'Signup failed',
//             };
//         }

//         // Extract email from response (it comes in the message field)
//         const userEmail = data.data?.email || (data.message && data.message.includes('@') ? data.message : null);

//         return {
//             statusCode: response.status,
//             status: data.status === true,
//             message: data.message || 'Account created successfully',
//             data: {
//                 email: userEmail,
//                 invitationCode: cleanCode,
//                 ...data.data,
//             },
//         };
//     } catch (error: any) {
//         console.error('❌ SignupStaff error:', error.message);
        
//         return {
//             statusCode: 500,
//             status: false,
//             message: error.message || 'Network error. Please try again.',
//         };
//     }
// };

/* eslint-disable @typescript-eslint/no-explicit-any */

'use server';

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

        const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;
        const cleanCode = invitationCode.trim();

        console.log('📍 Endpoint:', endpoint);
        console.log('📦 Invitation Code:', cleanCode);

        const response = await fetch(endpoint, {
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

        const data = await response.json();
        console.log('📡 Response status:', response.status);
        console.log('📡 Response data:', data);

        if (!response.ok) {
            return {
                statusCode: response.status,
                status: false,
                message: data.message || 'Signup failed',
            };
        }

        const userEmail = data.data?.email || (data.message && data.message.includes('@') ? data.message : null);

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
        console.error('❌ SignupStaff error:', error.message);
        
        return {
            statusCode: 500,
            status: false,
            message: error.message || 'Network error. Please try again.',
        };
    }
};