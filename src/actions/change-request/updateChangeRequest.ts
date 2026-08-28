// src/actions/change-request/updateChangeRequest.ts
'use client';

import Cookies from 'js-cookie';

interface RiskItem {
  id?: string;
  category: string;
  benefitOfChange: string;
}

export interface UpdateChangeRequestPayload {
  projectId: string;
  typeOfChange: string;
  descOfPresentSituation: string;
  justOfChange: string;
  systemOrAssetToChange: string;
  detailsOfNewChangesRequired: string;
  benefitOfChange: string;
  potentialRisk: string;
  impact: string;
  likelihoodOfRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactValue: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskValue: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  mitigation: string;
  risks: RiskItem[];
}

/**
 * Client-side function to update a change request
 * PUT /api/v1/change-requests/:id
 * Uses MIDDLEWARE service
 */
export async function updateChangeRequest(
  id: string,
  payload: UpdateChangeRequestPayload
): Promise<{ success: boolean; message: string; data?: any }> {
  try {
    if (!id) {
      return {
        success: false,
        message: 'Change request ID is required',
      };
    }

    if (!payload.projectId) {
      return {
        success: false,
        message: 'Project ID is required. Please select a valid project.',
      };
    }

    const token = Cookies.get('accessToken');
    
    // Use environment variable with fallback
    const BASE_URL = process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL || 
                      'https://tasktracker-middleware-service.staging.redpay.africa';

    // Ensure we have a clean URL
    const cleanBaseUrl = BASE_URL.replace(/\/+$/, '');
    const fullUrl = `${cleanBaseUrl}/api/v1/change-requests/${id}`;

    console.log('📤 PUT Request URL:', fullUrl);
    console.log('📤 PUT Request ID:', id);
    console.log('📤 PUT Payload:', JSON.stringify(payload, null, 2));

    const response = await fetch(fullUrl, {
      method: 'PUT',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    console.log('📡 PUT Response status:', response.status);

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

    console.log('📡 PUT Response data:', result);

    if (response.ok) {
      return {
        success: true,
        message: result?.message || 'Change request updated successfully',
        data: result?.data,
      };
    }

    if (response.status === 400) {
      return {
        success: false,
        message: result?.message || 'Invalid data provided',
        data: result,
      };
    }
    if (response.status === 404) {
      return {
        success: false,
        message: 'Change request not found',
        data: result,
      };
    }
    if (response.status === 403) {
      return {
        success: false,
        message: 'You do not have permission to update this change request.',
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
      message: result?.message || `Failed to update change request (Status: ${response.status})`,
      data: result,
    };
  } catch (error: any) {
    console.error('❌ Error updating change request:', error);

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
      message: error.message || 'Failed to update change request. Please try again.',
    };
  }
}