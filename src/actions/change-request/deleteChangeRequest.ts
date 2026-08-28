// src/actions/change-request/deleteChangeRequest.ts
'use client';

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
    
    // ============================================================
    // USE ENVIRONMENT VARIABLE - NO HARDCODING
    // ============================================================
    const baseUrl = process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL;
    
    if (!baseUrl) {
      console.error('❌ NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL is not set');
      return {
        success: false,
        message: 'API URL is not configured. Please contact support.',
      };
    }
    
    // Remove trailing slash if present
    const cleanBaseUrl = baseUrl.replace(/\/+$/, '');
    const fullUrl = `${cleanBaseUrl}/api/v1/change-requests/${id}`;

    console.log('📤 DELETE Request URL:', fullUrl);
    console.log('📤 DELETE Request ID:', id);
    console.log('🔑 Token exists:', !!token);

    // Use fetch with the full absolute URL
    const response = await fetch(fullUrl, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    console.log('📡 DELETE Response status:', response.status);

    // Get the response data
    let result: any;
    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      result = await response.json();
    } else {
      const text = await response.text();
      try {
        result = JSON.parse(text);
      } catch {
        result = { message: text || 'No response body' };
      }
    }

    console.log('📡 DELETE Response data:', result);

    // Check if the response is successful
    if (response.ok) {
      return {
        success: true,
        message: result?.message || 'Change request deleted successfully',
        data: result?.data,
      };
    }

    // Handle different error status codes
    if (response.status === 404) {
      return {
        success: false,
        message: 'Change request not found. It may have already been deleted.',
        data: result,
      };
    }
    if (response.status === 403) {
      return {
        success: false,
        message: 'You do not have permission to delete this change request.',
        data: result,
      };
    }
    if (response.status === 401) {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
        data: result,
      };
    }

    return {
      success: false,
      message: result?.message || `Failed to delete change request (Status: ${response.status})`,
      data: result,
    };
  } catch (error: any) {
    console.error('❌ Error deleting change request:', error);

    // Check if it's a network error
    if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
      return {
        success: false,
        message: 'Network error. Please check your connection and try again.',
      };
    }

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