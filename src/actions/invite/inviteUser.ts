// /* eslint-disable prefer-const */
// /* eslint-disable @typescript-eslint/no-explicit-any */

// 'use server';

// import { cookies } from 'next/headers';

// export interface InviteUserResponse {
// 	statusCode: number;
// 	status: boolean;
// 	message: string;
// 	data: any;
// }

// function formatPhoneNumber(phone: string): string {
// 	let cleaned = phone.replace(/\D/g, '');
// 	if (cleaned.startsWith('0') && cleaned.length === 10) {
// 		return '+234' + cleaned.slice(1);
// 	}
// 	if (cleaned.startsWith('234') && cleaned.length === 12) {
// 		return '+' + cleaned;
// 	}
// 	if (phone.startsWith('+') && phone.length >= 10) {
// 		return phone.replace(/\s/g, '');
// 	}
// 	if (cleaned.length === 10 && !cleaned.startsWith('0')) {
// 		return '+234' + cleaned;
// 	}
// 	if (!phone.startsWith('+')) {
// 		return '+' + cleaned;
// 	}
// 	return phone.replace(/\s/g, '');
// }

// export const inviteUser = async (payload: any): Promise<InviteUserResponse> => {
// 	try {
// 		console.log('========== INVITE USER DEBUG START ==========');
// 		console.log('📌 Received payload:', JSON.stringify(payload, null, 2));

// 		const cookieStore = await cookies();
// 		const token = cookieStore.get('accessToken')?.value;

// 		console.log('🔑 Token found:', !!token);

// 		if (!token) {
// 			throw new Error('No access token found. Please log in again.');
// 		}

// 		const formattedPhone = formatPhoneNumber(payload.phoneNumber);
// 		console.log('📞 Formatted phone:', formattedPhone);

// 		// VALIDATE AND NORMALIZE USERTYPE
// 		// Allowed user types: MANAGEMENTSTAFF and TEAMLEAD only
// 		const validUserTypes = ['MANAGEMENTSTAFF', 'TEAMLEAD'];
// 		let userType = payload.userType?.toUpperCase().trim();

// 		console.log('📌 Original userType:', payload.userType);
// 		console.log('📌 Normalized userType:', userType);

// 		if (!userType) {
// 			throw new Error(
// 				'User type is required. Must be either MANAGEMENTSTAFF or TEAMLEAD',
// 			);
// 		}

// 		if (!validUserTypes.includes(userType)) {
// 			throw new Error(
// 				`Invalid user type: "${userType}". Allowed values: MANAGEMENTSTAFF, TEAMLEAD`,
// 			);
// 		}

// 		// Normalize other fields
// 		const firstName = payload.firstName?.toUpperCase().trim();
// 		const lastName = payload.lastName?.toUpperCase().trim();
// 		const email = payload.email?.toLowerCase().trim();

// 		if (!firstName) throw new Error('First name is required');
// 		if (!lastName) throw new Error('Last name is required');
// 		if (!email) throw new Error('Email is required');
// 		if (!payload.departmentId) throw new Error('Department ID is required');
// 		if (!payload.roleId) throw new Error('Role ID is required');

// 		const fullPayload = {
// 			firstName: firstName,
// 			lastName: lastName,
// 			email: email,
// 			phoneNumber: formattedPhone,
// 			userType: userType, // Will be either MANAGEMENTSTAFF or TEAMLEAD
// 			departmentId: payload.departmentId,
// 			roleId: payload.roleId,
// 		};

// 		console.log('📦 Final payload:', JSON.stringify(fullPayload, null, 2));

// 		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

// 		if (!BASE_URL) {
// 			throw new Error('BASE_URL is not configured. Check your .env.local file');
// 		}

// 		const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;
// 		console.log('📍 Endpoint:', endpoint);

// 		const response = await fetch(endpoint, {
// 			method: 'POST',
// 			headers: {
// 				'Content-Type': 'application/json',
// 				Authorization: `Bearer ${token}`,
// 			},
// 			body: JSON.stringify(fullPayload),
// 		});

// 		const responseText = await response.text();
// 		console.log('📡 Response status:', response.status);
// 		console.log('📡 Raw response:', responseText);

// 		let data;
// 		try {
// 			data = JSON.parse(responseText);
// 		} catch (e) {
// 			console.error('Failed to parse JSON:', e);
// 			throw new Error(`Invalid response: ${responseText}`);
// 		}

// 		if (data.status === true) {
// 			console.log('✅ Invite successful!');
// 			console.log('========== INVITE USER DEBUG END ==========');
// 			return data;
// 		}

// 		// Handle specific error messages
// 		if (data.message?.includes('role was not found')) {
// 			throw new Error(
// 				'The selected role is not valid for this organization. Please select a different role.',
// 			);
// 		}

// 		if (data.message?.includes('dto field is required')) {
// 			throw new Error(
// 				'Invalid user type. Please select MANAGEMENTSTAFF or TEAMLEAD.',
// 			);
// 		}

// 		throw new Error(data.message || 'Failed to invite user');
// 	} catch (error: any) {
// 		console.error('❌ Invite error:', error);
// 		console.log('========== INVITE USER DEBUG END ==========');
// 		throw error;
// 	}
// };
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */

'use server';

import { cookies } from 'next/headers';

export interface InviteUserResponse {
    statusCode: number;
    status: boolean;
    message: string;
    data: any;
}

function formatPhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('0') && cleaned.length === 10) {
        return '+234' + cleaned.slice(1);
    }
    if (cleaned.startsWith('234') && cleaned.length === 12) {
        return '+' + cleaned;
    }
    if (phone.startsWith('+') && phone.length >= 10) {
        return phone.replace(/\s/g, '');
    }
    if (cleaned.length === 10 && !cleaned.startsWith('0')) {
        return '+234' + cleaned;
    }
    if (!phone.startsWith('+')) {
        return '+' + cleaned;
    }
    return phone.replace(/\s/g, '');
}

export const inviteUser = async (payload: any): Promise<InviteUserResponse> => {
    try {
        console.log('========== INVITE USER DEBUG START ==========');
        console.log('📌 Received payload:', JSON.stringify(payload, null, 2));

        const cookieStore = await cookies();
        const token = cookieStore.get('accessToken')?.value;
        
        console.log('🔑 Token found:', !!token);

        if (!token) {
            throw new Error('No access token found. Please log in again.');
        }

        const formattedPhone = formatPhoneNumber(payload.phoneNumber);
        console.log('📞 Formatted phone:', formattedPhone);

        // VALIDATE AND NORMALIZE USERTYPE
        const validUserTypes = ['MANAGEMENTSTAFF', 'TEAMLEAD'];
        let userType = payload.userType?.toUpperCase().trim();
        
        if (!userType) {
            throw new Error('User type is required. Must be either MANAGEMENTSTAFF or TEAMLEAD');
        }
        
        if (!validUserTypes.includes(userType)) {
            throw new Error(`Invalid user type: "${userType}". Allowed values: MANAGEMENTSTAFF, TEAMLEAD`);
        }

        const fullPayload = {
            firstName: payload.firstName.toUpperCase(),
            lastName: payload.lastName.toUpperCase(),
            email: payload.email.toLowerCase(),
            phoneNumber: formattedPhone,
            userType: userType,
            departmentId: payload.departmentId,
            roleId: payload.roleId,
        };

        console.log('📦 Final payload:', JSON.stringify(fullPayload, null, 2));

        const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

        if (!BASE_URL) {
            throw new Error('BASE_URL is not configured');
        }

        const endpoint = `${BASE_URL}/api/v1/Authentication/invitation/invite-user`;
        console.log('📍 Endpoint:', endpoint);

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(fullPayload),
        });

        const responseText = await response.text();
        console.log('📡 Response status:', response.status);
        console.log('📡 Raw response:', responseText);

        let data;
        try {
            data = JSON.parse(responseText);
        } catch (e) {
            console.error('Failed to parse JSON:', e);
            throw new Error(`Invalid response: ${responseText}`);
        }

        if (data.status === true) {
            console.log('✅ Invite successful!');
            console.log('========== INVITE USER DEBUG END ==========');
            return data;
        }

        throw new Error(data.message || 'Failed to invite user');
    } catch (error: any) {
        console.error('❌ Invite error:', error);
        console.log('========== INVITE USER DEBUG END ==========');
        throw error;
    }
};