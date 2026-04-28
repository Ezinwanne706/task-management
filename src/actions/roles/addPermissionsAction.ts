// /* eslint-disable @typescript-eslint/no-explicit-any */
// // src/actions/roles/addPermissionsAction.ts

// 'use server';

// import { fetchData } from '@/utils/fetchData';
// import { cookies } from 'next/headers';

// export interface AddPermissionsPayload {
// 	roleId: string;
// 	permissions: string[];
// }

// export interface AddPermissionsResponse {
// 	success: boolean;
// 	status: boolean;
// 	message: string;
// }

// export async function addPermissionsAction(payload: AddPermissionsPayload): Promise<AddPermissionsResponse> {
// 	try {
// 		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
		
// 		if (!BASE_URL) {
// 			throw new Error('Authentication API base URL not configured');
// 		}

// 		const cookieStore = await cookies();
// 		const token = cookieStore.get('accessToken')?.value;
// 		const orgId = cookieStore.get('organizationId')?.value || 'OR-ASK0241SCP0HTF';

// 		const permissionsArray = payload.permissions.map(perm => ({ permissionName: perm }));

// 		const requestBody = {
// 			roleId: payload.roleId,
// 			organizationId: orgId,
// 			permissions: permissionsArray,
// 		};

// 		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/add-permission`;
// 		console.log('📍 Adding permissions to role:', endpoint);

// 		const response = await fetchData<{
// 			status: boolean;
// 			message: string;
// 		}>(endpoint, {
// 			method: 'POST',
// 			body: JSON.stringify(requestBody),
// 		});

// 		if (!response) {
// 			return {
// 				success: false,
// 				status: false,
// 				message: 'No response from server',
// 			};
// 		}

// 		if (!response.status) {
// 			return {
// 				success: false,
// 				status: false,
// 				message: response.message || 'Failed to add permissions',
// 			};
// 		}

// 		return {
// 			success: true,
// 			status: true,
// 			message: response.message || 'Permissions added successfully',
// 		};
// 	} catch (error: any) {
// 		console.error('Add permissions error:', error);
// 		return {
// 			success: false,
// 			status: false,
// 			message: error.message || 'Failed to add permissions',
// 		};
// 	}
// }