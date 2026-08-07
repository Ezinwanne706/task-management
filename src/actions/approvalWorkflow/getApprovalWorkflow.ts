import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

 const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;


//general get Approval Groups
export const getApprovalGroupsAction = async (values?: {
  currentPage?: number;
  pageSize?: number;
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

    const url = `${BASE_URL}/api/v1/approval-groups?${queryParams.toString()}`; 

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

//get approval group by organisation
export const getApprovalGroupsByOrgAction = async (values?: {
  organizationId: string;
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();

    if (values?.organizationId) queryParams.append('organizationId', values.organizationId);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

const url = `${BASE_URL}/api/v1/approval-groups/organization/${values?.organizationId || ""}?${queryParams.toString()}`;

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
    console.error("getApprovalGroupsByOrgAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};

//get approval group by id
export const getApprovalGroupsbyIdAction = async (values?: {
  id: string;
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();

    if (values?.id) queryParams.append('id', values.id);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${BASE_URL}/api/v1/approval-groups/${values?.id || ""}?${queryParams.toString()}`; 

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
    console.error("getApprovalGroupsbyIdAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};

//get users in an approval group
export const getApprovalGroupsUsersAction = async (values?: {
  id: string;
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();

    if (values?.id) queryParams.append('id', values.id);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${BASE_URL}/api/v1/approval-groups/${values?.id || ""}/users?${queryParams.toString()}`; 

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
    console.error("getApprovalGroupsUsersAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};

//geeral get ApprovalLevel
export const getApprovalLevelsAction = async (values?: {
  currentPage?: number;
  pageSize?: number;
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

    const url = `${BASE_URL}/api/v1/approval-levels?${queryParams.toString()}`; 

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
      message: response?.message || "Approval Levels fetched successfully",
    };
  } catch (error: any) {
    console.error("getApprovalLevelsAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};

//get Approval Level by Organisation
export const getApprovalLevelByOrgAction = async (values?: {
  organizationId: string;
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();

    if (values?.organizationId) queryParams.append('organizationId', values.organizationId);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

const url = `${BASE_URL}/api/v1/approval-levels/organization/${values?.organizationId || ""}?${queryParams.toString()}`;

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
    console.error("getApprovalGroupsByOrgAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};

//get Approval Groups in Approval level
export const getApprovalLevelsbyIdAction = async (values?: {
  id: string;
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
   
    const token = Cookies.get("accessToken"); 
    const queryParams = new URLSearchParams();

    if (values?.id) queryParams.append('id', values.id);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${BASE_URL}/api/v1/approval-levels/${values?.id || ""}?${queryParams.toString()}`; 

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
    console.error("getApprovalGroupsMembersAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch approval groups",
    };
  }
};
