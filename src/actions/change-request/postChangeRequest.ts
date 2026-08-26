// src/actions/change-request/postChangeRequest.ts
'use client';

import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';

interface RiskItem {
  id?: string;
  category: string;
  benefitOfChange: string;
}

export interface CreateChangeRequestPayload {
  projectId: string;
  typeOfChange: string;
  descOfPresent: string;          // Changed from descOfPresentSituation
  justificationOfChange: string;   // Changed from justOfChange
  assetToChange: string;          // Changed from systemOrAssetToChange
  newChangesRequired: string;     // Changed from detailsOfNewChangesRequired
  benefitsOfChange: string;       // Changed from benefitOfChange
  potentialRisk: string;
  impact: string;
  likelihoodOfRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactValue: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskValue: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  mitigation: string;
  risks: RiskItem[];
  approvalLevel: string;
}

interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: any;
}

/**
 * Client-side function to create a change request
 * Uses the company's fetchData utility for consistency
 * Calls the POST endpoint: /api/v1/change-requests
 */
export async function createChangeRequest(
  payload: CreateChangeRequestPayload
): Promise<{ success: boolean; message: string; data?: any }> {
  try {
    // Validate that projectId is provided
    if (!payload.projectId) {
      return {
        success: false,
        message: 'Project ID is required. Please select a valid project.',
      };
    }

    // Validate that approvalLevel is provided
    if (!payload.approvalLevel || payload.approvalLevel === '') {
      return {
        success: false,
        message: 'Approval level is required. Please select a valid approval level.',
      };
    }

    const token = Cookies.get('accessToken');
    
    // Use MIDDLEWARE service for POST requests
    const BASE_URL = process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL || 
                      'https://tasktracker-middleware-service.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/change-requests`;

    console.log('📤 Creating change request:', {
      url: endpoint,
      projectId: payload.projectId,
      approvalLevel: payload.approvalLevel,
      payload: JSON.stringify(payload, null, 2),
    });

    const result = await fetchData<ApiResponse>(endpoint, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });

    console.log('📡 Response from fetchData:', result);

    if (!result) {
      return {
        success: false,
        message: 'No response received from server',
      };
    }

    const isSuccess = result.status === true || 
                      result.statusCode === 200 || 
                      result.statusCode === 201;

    if (!isSuccess) {
      if (result.statusCode === 400) {
        if (result.message?.toLowerCase().includes('approval')) {
          return {
            success: false,
            message: 'Invalid approval level. Please select a valid approval level.',
            data: result.data,
          };
        }
        if (result.message?.toLowerCase().includes('project')) {
          return {
            success: false,
            message: 'Invalid project. Please select a valid project.',
            data: result.data,
          };
        }
      }
      if (result.statusCode === 404) {
        return {
          success: false,
          message: 'Resource not found. Please check your selections.',
          data: result.data,
        };
      }
      return {
        success: false,
        message: result.message || 'Failed to create change request',
        data: result.data,
      };
    }
    
    return {
      success: true,
      message: result.message || 'Change request created successfully',
      data: result.data,
    };
  } catch (error: any) {
    console.error('❌ Error creating change request:', error);
    
    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }
    
    if (error.message?.includes('Project not found')) {
      return {
        success: false,
        message: 'Project not found. Please select a valid project.',
      };
    }
    
    if (error.message?.includes('Approval')) {
      return {
        success: false,
        message: 'Approval level issue. Please select a valid approval level.',
      };
    }
    
    return {
      success: false,
      message: error.message || 'Failed to create change request. Please try again.',
    };
  }
}