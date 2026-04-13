import { fetchData } from '@/utils/fetchData';
import { getDeviceDetails, getLocationWithFallback, getIpAddress } from '@/utils/deviceDetails';
import Cookies from 'js-cookie';
import jwt from 'jsonwebtoken';
 

export interface LoginPayload {
	email: string;
	password: string;
	device: string;
	location: string;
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

export const loginUser = async (
	email: string,
	password: string,
): Promise<LoginResponse> => {
	try {
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		if (!BASE_URL) {
			throw new Error('Authentication API base URL not configured');
		}

		const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

		// Device info
		const device =
			typeof window !== 'undefined'
				? navigator.userAgent.substring(0, 100)
				: 'web-server';

		// Location fallback
		const location =
			typeof window !== 'undefined' ? navigator.language || 'en' : 'unknown';

		const payload: LoginPayload = {
			email,
			password,
			device,
			location,
			ipAddress: '0.0.0.0',
		};

		console.log('🔐 Login Payload:', {
			...payload,
			password: '********',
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
			path: '/',
		});

		Cookies.set('refreshToken', refreshToken, {
			expires: 7,
			secure: true,
			sameSite: 'lax',
			path: '/',
		});

		// Decode token and build clean fullName
		const decoded: any = jwt.decode(accessToken);
        console.log("=== COLLEAGUE TOKEN DEBUG ==="); console.log("aud:", decoded?.aud); console.log("iss:", decoded?.iss); console.log("scope:", decoded?.scope); console.log("client_id:", decoded?.client_id); console.log("Full decoded:", decoded); console.log("=== END TOKEN DEBUG ===");
 

		let fullName = 'User';

		if (decoded?.fullName && typeof decoded.fullName === 'string') {
			fullName = decoded.fullName.trim();
		} else if (decoded?.userName && typeof decoded.userName === 'string') {
			fullName = decoded.userName.trim();
		} else if (decoded?.firstName && decoded?.lastName) {
			fullName = `${decoded.firstName} ${decoded.lastName}`.trim();
		} else {
			// Clean email fallback (e.g. onyekachi.ngwobia → Onyekachi Ngwobia)
			fullName = email
				.split('@')[0]
				.replace(/[._-]/g, ' ')
				.replace(/\b\w/g, (char) => char.toUpperCase());
		}

		const userData = {
			fullName: fullName,
			role: decoded?.roleName || decoded?.role || 'Management',
			email: decoded?.email || email,
			organizationId: decoded?.organizationId,
		};

		localStorage.setItem('userData', JSON.stringify(userData));

		console.log('✅ Saved clean user data:', userData);

		return response;
	} catch (error: any) {
		console.error('❌ Login error:', error);
		throw error;
	}
};
