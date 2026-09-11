import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

 const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

export const getApprovalEntityId = async (values?: {
  entityId: string;
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();

    if (values?.entityId) queryParams.append('entityId', values.entityId);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

const url = `${BASE_URL}/api/v1/approvals/entity/${values?.entityId || ""}?${queryParams.toString()}`;

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    // Validated mapping safely fallback arrays matching production object trees
    return {
      success: response?.status || response?.success || false,
      data: response?.data?.items || response?.data || [], 
      total: response?.data?.total || 10, 
      message: response?.message || "Approval Id fetched successfully",
    };
  } catch (error: any) {
    console.error("getApprovalGroupsByOrgAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};

export const getApprovals = async (values?: {
  currentPage?: number;
  pageSize?: number;
  entityId?: string;
  entityType?: "PROJECT" | "CHANGE_REQUEST" | "TASK";
  organizationId?: string;
  search?: string;
  isActive?: boolean;
  sortBy?: 'createdAt' | 'name' | 'isActive';
  sortOrder?: 'ASC' | 'DESC';
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();
    
    queryParams.append('currentPage', String(values?.currentPage || 1));
    queryParams.append('pageSize', String(values?.pageSize || 10)); 

    if (values?.organizationId) queryParams.append('organizationId', values.organizationId);
    if (values?.entityId) queryParams.append('entityId', values.entityId);
    if (values?.entityType) queryParams.append('entityType', values.entityType);
    if (values?.search) queryParams.append('search', values.search);
    if (values?.sortBy) queryParams.append('sortBy', values.sortBy);
    if (values?.sortOrder) queryParams.append('sortOrder', values.sortOrder);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${BASE_URL}/api/v1/approvals?${queryParams.toString()}`; 

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    // Validated mapping safely fallback arrays matching production object trees
    return {
      success: response?.status || response?.success || false,
      data: response?.data?.items || response?.data || [], 
      total: response?.data?.total || 10, 
      message: response?.message || "Approval Groups fetched successfully",
    };
  } catch (error: any) {
    console.error("getApprovalGroupsAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};