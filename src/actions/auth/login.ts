/* eslint-disable @typescript-eslint/no-explicit-any */
import Cookies from 'js-cookie';
import jwt from 'jsonwebtoken';
import {
	getDeviceDetails,
	getLocationWithFallback,
	getIpAddress,
} from '@/utils/deviceDetails';

export interface LoginPayload {
	email: string;
	password: string;
	twoFactorToken?: string[];
	device: string | null;
	location: string | null;
	ipAddress: string | null;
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
	const BASE_URL =
		process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL ??
		'https://protrack-reporting.staging.redpay.africa';

	if (!BASE_URL) {
		throw new Error('Authentication API base URL is not configured');
	}

	const deviceDetails = getDeviceDetails();
	const location = await getLocationWithFallback();
	const ipAddress = await getIpAddress();

	// Construct the payload correctly
	const payload: LoginPayload = {
		email: email,
		password: password,
		device: deviceDetails.platform || 'Web Browser',
		location: location ? `${location.latitude},${location.longitude}` : null,
		ipAddress: ipAddress || '0.0.0.0',
	};

	const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

	const response = await fetch(endpoint, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(payload),
	});

	const responseData: LoginResponse = await response.json().catch(() => {
		throw new Error('Server returned an invalid response');
	});

	if (!response.ok || !responseData?.status) {
		throw new Error(responseData?.message || 'Login failed');
	}

	const accessToken = String(responseData.data.accessToken);
	const refreshToken = String(responseData.data.refreshToken);
	const decodedToken: any = jwt.decode(accessToken);

	if (!decodedToken || typeof decodedToken === 'string') {
		throw new Error('Invalid token format');
	}

	// Set Expiry
	const expiry = decodedToken.exp ? new Date(decodedToken.exp * 1000) : 1;

	Cookies.set('accessToken', accessToken, {
		expires: expiry,
		secure: true,
		sameSite: 'strict',
		path: '/',
	});

	Cookies.set('refreshToken', refreshToken, {
		secure: true,
		sameSite: 'strict',
		path: '/',
	});

	// Dynamic extraction of info
	const organizationId =
		decodedToken.organizationId ||
		decodedToken.orgId ||
		decodedToken.OrganizationId;
	const fullName =
		decodedToken.fullName ||
		decodedToken.userName ||
		(decodedToken.firstName
			? `${decodedToken.firstName} ${decodedToken.lastName}`
			: 'User');

	const userData = {
		fullName,
		role:
			decodedToken.roleName ||
			decodedToken.role ||
			decodedToken.userRole ||
			'Management',
		email: decodedToken.email || email,
		organizationId,
	};

	if (typeof window !== 'undefined') {
		localStorage.setItem('userData', JSON.stringify(userData));
		if (organizationId) {
			localStorage.setItem('organizationId', organizationId);
			Cookies.set('organizationId', organizationId, {
				secure: true,
				sameSite: 'strict',
				path: '/',
			});
		}
	}

	return responseData;
};
