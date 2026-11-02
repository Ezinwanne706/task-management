// src/actions/change-request/updateChangeRequest.ts
'use client';

import Cookies from 'js-cookie';

interface RiskItem {
  id?: string;
  category: string;
  benefitOfChange: string;
}

/** Form / UI shape (either naming style is accepted) */
export interface UpdateChangeRequestPayload {
  projectId: string;
  typeOfChange: string;
  descOfPresentSituation?: string;
  descOfPresent?: string;
  justOfChange?: string;
  justificationOfChange?: string;
  systemOrAssetToChange?: string;
  assetToChange?: string;
  detailsOfNewChangesRequired?: string;
  newChangesRequired?: string;
  benefitOfChange?: string;
  benefitsOfChange?: string;
  potentialRisk: string;
  impact: string;
  likelihoodOfRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactValue: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskValue: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  mitigation: string;
  risks: RiskItem[];
}

/** Map UI fields → names the API actually persists */
function toApiBody(payload: UpdateChangeRequestPayload) {
  return {
    projectId: payload.projectId,
    typeOfChange: payload.typeOfChange?.trim() ?? '',
    descOfPresent:
      payload.descOfPresent ?? payload.descOfPresentSituation ?? '',
    justificationOfChange:
      payload.justificationOfChange ?? payload.justOfChange ?? '',
    assetToChange:
      payload.assetToChange ?? payload.systemOrAssetToChange ?? '',
    newChangesRequired:
      payload.newChangesRequired ?? payload.detailsOfNewChangesRequired ?? '',
    benefitsOfChange:
      payload.benefitsOfChange ?? payload.benefitOfChange ?? '',
    potentialRisk: payload.potentialRisk ?? '',
    impact: payload.impact ?? '',
    likelihoodOfRisk: payload.likelihoodOfRisk,
    impactValue: payload.impactValue,
    riskValue: payload.riskValue,
    mitigation: payload.mitigation ?? '',
    risks: Array.isArray(payload.risks) ? payload.risks : [],
  };
}

/**
 * PUT /api/v1/change-requests/:id (middleware)
 */
export async function updateChangeRequest(
  id: string,
  payload: UpdateChangeRequestPayload,
): Promise<{ success: boolean; message: string; data?: any }> {
  try {
    if (!id) {
      return { success: false, message: 'Change request ID is required' };
    }
    if (!payload.projectId) {
      return {
        success: false,
        message: 'Project ID is required. Please select a valid project.',
      };
    }

    const token = Cookies.get('accessToken');
    const BASE_URL =
      process.env.NEXT_PUBLIC_TASK_MIDDLEWARE_API_URL ||
      'https://tasktracker-middleware-service.staging.redpay.africa';
    const fullUrl = `${BASE_URL.replace(/\/+$/, '')}/api/v1/change-requests/${id}`;

    const body = toApiBody(payload);

    const response = await fetch(fullUrl, {
      method: 'PUT',
      headers: {
        accept: '*/*',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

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
      message:
        result?.message ||
        `Failed to update change request (Status: ${response.status})`,
      data: result,
    };
  } catch (error: any) {
    if (
      error.message?.includes('Failed to fetch') ||
      error.message?.includes('NetworkError')
    ) {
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
      message:
        error.message || 'Failed to update change request. Please try again.',
    };
  }
}