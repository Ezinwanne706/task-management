// src/actions/change-request/getRisks.ts
'use client';

import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';

export interface RiskItem {
  id: string;
  category: string;
  benefitOfChange: string;
  changeRequestId: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  status: string | null;
}

export interface RisksResponse {
  items: RiskItem[];
  stats: {
    total: number;
    byChangeRequest: Record<string, number>;
    byCategory: Record<string, number>;
  };
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface SingleRiskResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: RiskItem;
}

export interface RisksListResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: RisksResponse | RiskItem[];
}

export interface GetRisksParams {
  currentPage?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'DESC' | 'ASC';
}

/**
 * Get all risks with pagination
 * GET /api/v1/risks
 * Uses REPORTING service
 */
export async function getRisks(
  params: GetRisksParams = {}
): Promise<{ success: boolean; message: string; data?: RisksResponse }> {
  try {
    const token = Cookies.get('accessToken');
    const queryParams = new URLSearchParams();

    if (params.currentPage) queryParams.append('currentPage', params.currentPage.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || 
                      'https://protrack-reporting.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/risks?${queryParams.toString()}`;

    console.log('🌐 Fetching risks:', endpoint);

    const result = await fetchData<RisksListResponse>(endpoint, {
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
        message: result.message || 'Failed to fetch risks',
      };
    }

    // Handle response data - it could be an array or an object with items
    let data: RisksResponse;
    if (Array.isArray(result.data)) {
      data = {
        items: result.data,
        stats: { total: result.data.length, byChangeRequest: {}, byCategory: {} },
        total: result.data.length,
        totalPages: 1,
        currentPage: 1,
        pageSize: result.data.length
      };
    } else {
      data = result.data as RisksResponse;
    }

    return {
      success: true,
      message: result.message || 'Risks fetched successfully',
      data,
    };
  } catch (error: any) {
    console.error('❌ Error fetching risks:', error);

    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }

    return {
      success: false,
      message: error.message || 'Failed to fetch risks. Please try again.',
    };
  }
}

/**
 * Get a single risk by ID
 * GET /api/v1/risks/:id
 */
export async function getRiskById(
  id: string
): Promise<{ success: boolean; message: string; data?: RiskItem }> {
  try {
    if (!id) {
      return {
        success: false,
        message: 'Risk ID is required',
      };
    }

    const token = Cookies.get('accessToken');
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || 
                      'https://protrack-reporting.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/risks/${id}`;

    console.log('📤 Fetching risk by ID:', endpoint);

    const result = await fetchData<SingleRiskResponse>(endpoint, {
      method: 'GET',
      headers: {
        'accept': 'application/json',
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
        message: result.message || 'Failed to fetch risk',
      };
    }

    return {
      success: true,
      message: result.message || 'Risk fetched successfully',
      data: result.data,
    };
  } catch (error: any) {
    console.error('❌ Error fetching risk:', error);

    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }

    return {
      success: false,
      message: error.message || 'Failed to fetch risk. Please try again.',
    };
  }
}

/**
 * Get risks by change request ID
 * GET /api/v1/risks/change-request/:changeRequestId
 */
export async function getRisksByChangeRequest(
  changeRequestId: string
): Promise<{ success: boolean; message: string; data?: RiskItem[] }> {
  try {
    if (!changeRequestId) {
      return {
        success: false,
        message: 'Change request ID is required',
      };
    }

    const token = Cookies.get('accessToken');
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || 
                      'https://protrack-reporting.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/risks/change-request/${changeRequestId}`;

    console.log('📤 Fetching risks by change request:', endpoint);

    const result = await fetchData<RisksListResponse>(endpoint, {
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
        message: result.message || 'Failed to fetch risks',
      };
    }

    const data = Array.isArray(result.data) ? result.data : [];

    return {
      success: true,
      message: result.message || 'Risks fetched successfully',
      data,
    };
  } catch (error: any) {
    console.error('❌ Error fetching risks:', error);

    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }

    return {
      success: false,
      message: error.message || 'Failed to fetch risks. Please try again.',
    };
  }
}

/**
 * Get risks by category
 * GET /api/v1/risks/category/:category
 */
export async function getRisksByCategory(
  category: string
): Promise<{ success: boolean; message: string; data?: RiskItem[] }> {
  try {
    if (!category) {
      return {
        success: false,
        message: 'Category is required',
      };
    }

    const token = Cookies.get('accessToken');
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || 
                      'https://protrack-reporting.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/risks/category/${category}`;

    console.log('📤 Fetching risks by category:', endpoint);

    const result = await fetchData<RisksListResponse>(endpoint, {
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
        message: result.message || 'Failed to fetch risks',
      };
    }

    const data = Array.isArray(result.data) ? result.data : [];

    return {
      success: true,
      message: result.message || 'Risks fetched successfully',
      data,
    };
  } catch (error: any) {
    console.error('❌ Error fetching risks:', error);

    if (error.message === 'Unauthorized') {
      return {
        success: false,
        message: 'Your session has expired. Please login again.',
      };
    }

    return {
      success: false,
      message: error.message || 'Failed to fetch risks. Please try again.',
    };
  }
}