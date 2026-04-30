/* eslint-disable @typescript-eslint/no-explicit-any */
// src/actions/roles/deleteRoleAction.ts

'use server';

import { cookies } from 'next/headers';

export interface DeleteRoleResponse {
    success: boolean;
    status: boolean;
    message: string;
    data?: any;
}

export async function deleteRoleAction(roleId: string): Promise<DeleteRoleResponse> {
    try {
        const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
        
        if (!BASE_URL) {
            throw new Error('Authentication API base URL not configured');
        }

        const cookieStore = await cookies();
        const token = cookieStore.get('accessToken')?.value;
        const orgId = cookieStore.get('organizationId')?.value || 'O-8MK40T3K62';

        if (!token) {
            throw new Error('No access token found');
        }

        const endpoint = `${BASE_URL}/api/v1/UserManagement/role/delete-role/${roleId}`;

        console.log('🗑️ Deleting role:', endpoint);
        console.log('📌 With orgId:', orgId);

        const response = await fetch(endpoint, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            // Try with body first (as your teammate noted backend might require orgId)
            body: JSON.stringify({ orgId }),
        });

        const data = await response.json().catch(() => ({}));

        console.log('📡 Delete role response:', data);

        if (response.ok && (data.status === true || response.status === 204)) {
            return {
                success: true,
                status: true,
                message: data.message || 'Role deleted successfully',
                data,
            };
        }

        return {
            success: false,
            status: false,
            message: data.message || `Failed to delete role (Status: ${response.status})`,
        };

    } catch (error: any) {
        console.error('❌ Delete role error:', error);
        return {
            success: false,
            status: false,
            message: error.message || 'Failed to delete role',
        };
    }
}