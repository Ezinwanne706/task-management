// src/actions/change-request/getChangeRequestsByProject.ts
'use client';

import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';
import type { ChangeRequestItem, ApiResponse } from './getChangeRequests';

/**
 * Client-side function to get change requests by project ID
 * GET /api/v1/change-requests/project/:projectId
 */
export async function getChangeRequestsByProject(
  projectId: string
): Promise<{ success: boolean; message: string; data?: ChangeRequestItem[] }> {
  try {
    if (!projectId) {
      return {
        success: false,
        message: 'Project ID is required',
      };
    }

    const token = Cookies.get('accessToken');
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || 
                      'https://protrack-reporting.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/change-requests/project/${projectId}`;

    console.log('📤 Fetching change requests by project:', endpoint);

    const result = await fetchData<ApiResponse>(endpoint, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    console.log('📡 Response from fetchData:', result);

    if (!result) {
      return {
        success: false,
        message: 'No response received from server',
      };
    }

    const isSuccess = result.status === true || 
                      result.statusCode === 200;

    if (!isSuccess) {
      return {
        success: false,
        message: result.message || 'Failed to fetch change requests',
      };
    }

    // Handle both array and items format
    const items = result.data?.items || result.data || [];

    return {
      success: true,
      message: result.message || 'Change requests fetched successfully',
      data: items,
    };
  } catch (error: any) {
    console.error('❌ Error fetching change requests:', error);

    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }

    return {
      success: false,
      message: error.message || 'Failed to fetch change requests. Please try again.',
    };
  }
}