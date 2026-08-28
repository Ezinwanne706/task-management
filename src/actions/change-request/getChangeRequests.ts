'use client';

import { fetchData } from '@/utils/fetchData';
import Cookies from 'js-cookie';
import { getUsersAction } from '@/actions/users/getAllUsers';

// Types
export interface ChangeRequestRisk {
  id?: string;
  category: string;
  benefitOfChange: string;
}

export interface ChangeRequestItem {
  id: string;
  projectId: string;
  projectName?: string;
  approvalLevelId?: string;
  typeOfChange: string;
  descOfPresentSituation?: string;
  descOfPresent?: string;
  justificationOfChange?: string;
  justOfChange?: string;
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
  approvalLevel?: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'DECLINED' | 'DRAFT';
  approvedBy?: string | null;
  approvedAt?: string | null;
  declinedBy?: string | null;
  declinedAt?: string | null;
  declineReason?: string | null;
  createdBy?: string;
  createdByName?: string;
  createdByAvatar?: string;
  modifiedBy?: string;
  createdAt: string;
  updatedAt: string;
  isDeleted: boolean;
  status?: string | null;
  risks: ChangeRequestRisk[];
}

export interface ChangeRequestStats {
  total: number;
  byApprovalStatus?: Record<string, number>;
  byLikelihood?: Record<string, number>;
  byImpact?: Record<string, number>;
  byProject?: Record<string, number>;
}

export interface ChangeRequestResponse {
  items: ChangeRequestItem[];
  stats: ChangeRequestStats;
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface ApiResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: ChangeRequestResponse;
}

export interface GetChangeRequestsParams {
  currentPage?: number;
  pageSize?: number;
  projectId?: string;
  approvalLevelId?: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'DECLINED';
  likelihoodOfRisk?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impactValue?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskValue?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  search?: string;
  fromDate?: string;
  toDate?: string;
  sortBy?: 'likelihoodOfRisk' | 'createdAt' | 'approvalStatus' | 'typeofChange';
  sortOrder?: 'DESC' | 'ASC';
  organizationId?: string;
}

/** Normalize users list from getUsersAction (many response shapes) */
function extractUsersArray(usersRes: any): any[] {
  if (!usersRes) return [];

  const data = usersRes.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(usersRes.users)) return usersRes.users;
  if (Array.isArray(usersRes.items)) return usersRes.items;

  return [];
}

function buildDisplayName(user: any): string {
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  return (
    fullName ||
    user.fullName ||
    user.name ||
    user.username ||
    user.email ||
    'Unknown User'
  );
}

function buildAvatar(user: any, displayName: string): string {
  const source = user.firstName || user.name || displayName || 'U';
  return String(source).charAt(0).toUpperCase();
}

/**
 * Load users for org (page 1 + page 2, max 200, pageSize always <= 100)
 */
async function loadUserMap(organizationId: string): Promise<
  Record<string, { name: string; avatar: string }>
> {
  const userMap: Record<string, { name: string; avatar: string }> = {};

  const pagesToLoad = [1, 2];

  for (const page of pagesToLoad) {
    try {
      const usersRes = await getUsersAction({
        organizationId,
        pageSize: 100,
        currentPage: page,
      } as any);

      console.log(`👥 getUsersAction page ${page}:`, {
        success: usersRes?.success,
        message: (usersRes as any)?.message,
        dataType: typeof usersRes?.data,
        isArray: Array.isArray(usersRes?.data),
        keys:
          usersRes?.data && typeof usersRes.data === 'object'
            ? Object.keys(usersRes.data as object)
            : [],
      });

      const usersArray = extractUsersArray(usersRes);
      console.log(`👥 Users extracted page ${page}:`, usersArray.length);

      usersArray.forEach((user: any) => {
        const ids = [user.id, user.userId, user._id].filter(Boolean);
        const displayName = buildDisplayName(user);
        const avatar = buildAvatar(user, displayName);

        ids.forEach((id) => {
          userMap[String(id)] = { name: displayName, avatar };
        });
      });

      // Stop if fewer than a full page (no more pages)
      if (usersArray.length < 100) break;
    } catch (err) {
      console.warn(`⚠️ getUsersAction page ${page} failed:`, err);
      break;
    }
  }

  console.log('👥 userMap size:', Object.keys(userMap).length);
  return userMap;
}

export async function getChangeRequests(
  params: GetChangeRequestsParams = {}
): Promise<{ success: boolean; message: string; data?: ChangeRequestResponse }> {
  try {
    const token = Cookies.get('accessToken');
    const queryParams = new URLSearchParams();

    if (params.currentPage) queryParams.append('currentPage', params.currentPage.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.projectId) queryParams.append('projectId', params.projectId);
    if (params.approvalLevelId) queryParams.append('approvalLevelId', params.approvalLevelId);
    if (params.approvalStatus) queryParams.append('approvalStatus', params.approvalStatus);
    if (params.likelihoodOfRisk) queryParams.append('likelihoodOfRisk', params.likelihoodOfRisk);
    if (params.impactValue) queryParams.append('impactValue', params.impactValue);
    if (params.riskValue) queryParams.append('riskValue', params.riskValue);
    if (params.search) queryParams.append('search', params.search);
    if (params.fromDate) queryParams.append('fromDate', params.fromDate);
    if (params.toDate) queryParams.append('toDate', params.toDate);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);
    if (params.organizationId) queryParams.append('organizationId', params.organizationId);

    const BASE_URL =
      process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
      'https://protrack-reporting.staging.redpay.africa';

    const endpoint = `${BASE_URL}/api/v1/change-requests?${queryParams.toString()}`;

    console.log('🌐 Fetching change requests:', endpoint);

    const result = await fetchData<ApiResponse>(endpoint, {
      method: 'GET',
      headers: {
        accept: '*/*',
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

    const isSuccess = result.status === true || result.statusCode === 200;

    if (!isSuccess) {
      return {
        success: false,
        message: result.message || 'Failed to fetch change requests',
        data: result.data,
      };
    }

    if (result.data?.items && result.data.items.length > 0) {
      const enrichedItems = await enrichChangeRequests(
        result.data.items,
        token,
        params.organizationId
      );
      result.data.items = enrichedItems;
    }

    return {
      success: true,
      message: result.message || 'Change requests fetched successfully',
      data: result.data,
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

async function enrichChangeRequests(
  items: any[],
  token?: string,
  organizationId?: string
): Promise<any[]> {
  if (!items || items.length === 0) return items;

  const BASE_URL =
    process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
    'https://protrack-reporting.staging.redpay.africa';

  // ---------- PROJECT NAMES ----------
  const projectIds = [...new Set(items.map((item) => item.projectId).filter(Boolean))];
  let projectMap: Record<string, string> = {};

  try {
    if (projectIds.length > 0 && token) {
      const projectResults = await Promise.all(
        projectIds.map(async (projectId) => {
          try {
            const url = `${BASE_URL}/api/v1/projects/${projectId}`;
            const response = await fetch(url, {
              method: 'GET',
              headers: {
                accept: '*/*',
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              cache: 'no-store',
            });

            if (response.ok) {
              const data = await response.json();
              return {
                id: projectId,
                name: data?.data?.name || data?.data?.title || projectId,
              };
            }
            return { id: projectId, name: projectId };
          } catch {
            return { id: projectId, name: projectId };
          }
        })
      );

      projectMap = projectResults.reduce((acc, curr) => {
        acc[curr.id] = curr.name;
        return acc;
      }, {} as Record<string, string>);
    }
  } catch (error) {
    console.warn('⚠️ Failed to fetch project details:', error);
  }

  // ---------- USER NAMES ----------
  let userMap: Record<string, { name: string; avatar: string }> = {};
  const orgId = organizationId || Cookies.get('organizationId');

  // DEBUG: see real field names from change-request API
  if (items[0]) {
    console.log('👤 First change-request item keys:', Object.keys(items[0]));
    console.log('👤 First change-request item sample:', items[0]);
  }

  if (orgId) {
    try {
      userMap = await loadUserMap(orgId);
    } catch (error) {
      console.warn('⚠️ Failed to load user map:', error);
    }
  } else {
    console.warn('⚠️ No organizationId — cannot resolve user names');
  }

  /** API may use different field names for the creator */
  const getCreatorId = (item: any): string => {
    const raw =
      item.createdBy ??
      item.createdById ??
      item.userId ??
      item.requesterId ??
      item.originatorId ??
      item.requestedBy ??
      item.modifiedBy ??
      item.ownerId ??
      '';
    return raw != null && raw !== '' ? String(raw) : '';
  };

  return items.map((item: any) => {
    const createdByKey = getCreatorId(item);
    const userInfo = createdByKey ? userMap[createdByKey] : undefined;

    if (createdByKey && !userInfo) {
      console.warn('⚠️ No user match for creator id:', createdByKey);
    }
    if (!createdByKey) {
      console.warn('⚠️ No creator id field on item:', item.id);
    }

    return {
      ...item,
      // keep a normalized createdBy for the table mapper
      createdBy: createdByKey || item.createdBy,
      projectName: projectMap[item.projectId] || item.projectId || 'Unknown Project',
      createdByName:
        userInfo?.name ||
        item.createdByName ||
        createdByKey ||
        'Unknown User',
      createdByAvatar: userInfo?.avatar || 'U',
    };
  });
}