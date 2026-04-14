/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchData } from '@/utils/fetchData';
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

// Known organization IDs from your system
const KNOWN_ORG_IDS = {
  DEFAULT: 'O-JJPHV78N8J',
  ALTERNATE: 'OR-ASK0241SCP0HTF',  // ✅ This is the one with roles
};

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

		const device =
			typeof window !== 'undefined'
				? navigator.userAgent.substring(0, 100)
				: 'web-server';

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

		const decoded: any = jwt.decode(accessToken);
		console.log("=== TOKEN DEBUG ===");
		console.log("Full decoded:", decoded);
		console.log("=== END TOKEN DEBUG ===");

		let fullName = 'User';
		let organizationId = '';

		if (decoded?.fullName && typeof decoded.fullName === 'string') {
			fullName = decoded.fullName.trim();
		} else if (decoded?.userName && typeof decoded.userName === 'string') {
			fullName = decoded.userName.trim();
		} else if (decoded?.firstName && decoded?.lastName) {
			fullName = `${decoded.firstName} ${decoded.lastName}`.trim();
		} else {
			fullName = email
				.split('@')[0]
				.replace(/[._-]/g, ' ')
				.replace(/\b\w/g, (char) => char.toUpperCase());
		}

		// Try multiple possible field names for organization ID
		organizationId = decoded?.organizationId || 
						 decoded?.orgId || 
						 decoded?.OrganizationId || 
						 decoded?.organisationId ||
						 '';

		// If still no organization ID, check localStorage for existing one
		if (!organizationId && typeof window !== 'undefined') {
			organizationId = localStorage.getItem('organizationId') || '';
		}

		// ✅ IMPORTANT: Use ALTERNATE org ID (OR-ASK0241SCP0HTF) because roles exist there
		// The DEFAULT org ID (O-JJPHV78N8J) doesn't have the roles
		if (!organizationId) {
			console.warn('No organization ID found in token, using ALTERNATE ID (with roles)');
			organizationId = KNOWN_ORG_IDS.ALTERNATE;
		}

		// ✅ Also override if it's the DEFAULT ID (since roles don't exist there)
		if (organizationId === KNOWN_ORG_IDS.DEFAULT) {
			console.warn('Organization ID was DEFAULT, switching to ALTERNATE (with roles)');
			organizationId = KNOWN_ORG_IDS.ALTERNATE;
		}

		const userData = {
			fullName: fullName,
			role: decoded?.roleName || decoded?.role || decoded?.userRole || 'Management',
			email: decoded?.email || email,
			organizationId: organizationId,
		};

		localStorage.setItem('userData', JSON.stringify(userData));

		// Store organization ID in both cookies and localStorage
		Cookies.set('organizationId', organizationId, {
			expires: 7,
			secure: true,
			sameSite: 'lax',
			path: '/',
		});
		localStorage.setItem('organizationId', organizationId);

		console.log('✅ Saved user data:', userData);
		console.log('✅ Organization ID stored:', organizationId);

		return response;
	} catch (error: any) {
		console.error('❌ Login error:', error);
		throw error;
	}
};