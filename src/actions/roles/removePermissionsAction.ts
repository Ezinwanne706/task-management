// /* eslint-disable @typescript-eslint/no-explicit-any */
// // src/actions/roles/removePermissionsAction.ts

// 'use server';

// import { fetchData } from '@/utils/fetchData';
// import { cookies } from 'next/headers';

// export interface RemovePermissionsPayload {
// 	roleId: string;
// 	permissions: string[];
// }

// export interface RemovePermissionsResponse {
// 	success: boolean;
// 	status: boolean;
// 	message: string;
// }

// export async function removePermissionsAction(
// 	payload: RemovePermissionsPayload,
// ): Promise<RemovePermissionsResponse> {
// 	try {
// 		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

// 		if (!BASE_URL) {
// 			throw new Error('Authentication API base URL not configured');
// 		}

// 		const cookieStore = await cookies();
// 		const token = cookieStore.get('accessToken')?.value;
// 		const orgId =
// 			cookieStore.get('organizationId')?.value || 'OR-ASK0241SCP0HTF';

// 		const permissionsArray = payload.permissions.map((perm) => ({
// 			permissionName: perm,
// 		}));

// 		const requestBody = {
// 			roleId: payload.roleId,
// 			organizationId: orgId,
// 			permissions: permissionsArray,
// 		};

// 		const endpoint = `${BASE_URL}/api/v1/UserManagement/role/remove-permission`;
// 		console.log('📍 Removing permissions from role:', endpoint);

// 		const response = await fetchData<{
// 			status: boolean;
// 			message: string;
// 		}>(endpoint, {
// 			method: 'DELETE',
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
// 				message: response.message || 'Failed to remove permissions',
// 			};
// 		}

// 		return {
// 			success: true,
// 			status: true,
// 			message: response.message || 'Permissions removed successfully',
// 		};
// 	} catch (error: any) {
// 		console.error('Remove permissions error:', error);
// 		return {
// 			success: false,
// 			status: false,
// 			message: error.message || 'Failed to remove permissions',
// 		};
// 	}
// }
