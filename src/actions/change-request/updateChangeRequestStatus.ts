// src/actions/change-request/deleteChangeRequest.ts
'use client';

import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';

interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: any;
}

/**
 * Client-side function to delete a change request
 * DELETE /api/v1/change-requests/:id
 * Uses MIDDLEWARE service
 */
export async function deleteChangeRequest(
  id: string
): Promise<{ success: boolean; message: string; data?: any }> {
  try {
    if (!id) {
      return {
        success: false,
        message: 'Change request ID is required',
      };
    }

    const token = Cookies.get('accessToken');
    const BASE_URL = process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL || 
                      'https://tasktracker-middleware-service.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/change-requests/${id}`;

    // console.log('📤 Deleting change request:', endpoint);

    const result = await fetchData<ApiResponse>(endpoint, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    // console.log('📡 Response from fetchData:', result);

    if (!result) {
      return {
        success: false,
        message: 'No response received from server',
      };
    }

    const isSuccess = result.status === true || 
                      result.statusCode === 200 || 
                      result.statusCode === 204;

    if (!isSuccess) {
      if (result.statusCode === 404) {
        return {
          success: false,
          message: 'Change request not found',
          data: result.data,
        };
      }
      return {
        success: false,
        message: result.message || 'Failed to delete change request',
        data: result.data,
      };
    }
    
    return {
      success: true,
      message: result.message || 'Change request deleted successfully',
      data: result.data,
    };
  } catch (error: any) {
    console.error('❌ Error deleting change request:', error);
    
    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }
    
    return {
      success: false,
      message: error.message || 'Failed to delete change request. Please try again.',
    };
  }
}