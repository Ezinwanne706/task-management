// import { fetchData } from "@/utils/fetchData";
// import Cookies from "js-cookie";

// export const getProjectsAction = async (values?: {
//   currentPage?: number;
//   pageSize?: number;
//   status?: string;
//   approvalStatus?: 'PENDING' | 'APPROVED' | 'DECLINED';
//   projectPriority?: 'LOW' | 'MEDIUM' | 'HIGH';
//   approverId?: string;
//   approvedBy?: string;
//   declinedBy?: string;
//   organizationId?: string;
//   search?: string;
//   deadlineFrom?: string;
//   deadlineTo?: string;
//   sortBy?: 'createdAt' | 'name' | 'status' | 'deadline' | 'updatedAt';
//   sortOrder?: 'ASC' | 'DESC';
//   filters?: { [key: string]: string | boolean };
// }) => { 
//   try {
//     const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
//     const token = Cookies.get("accessToken"); 
//     const queryParams = new URLSearchParams();
    
//     queryParams.append('currentPage', String(values?.currentPage || 1));
//     queryParams.append('pageSize', String(values?.pageSize || 10)); 

//     if (values?.status) queryParams.append('status', values.status);
//     if (values?.approvalStatus) queryParams.append('approvalStatus', values.approvalStatus); 
//     if (values?.projectPriority) queryParams.append('projectPriority', values.projectPriority);
//     if (values?.approverId) queryParams.append('approverId', values.approverId);
//     if (values?.approvedBy) queryParams.append('approvedBy', values.approvedBy); 
//     if (values?.declinedBy) queryParams.append('declinedBy', values.declinedBy); 
//     if (values?.organizationId) queryParams.append('organizationId', values.organizationId);
//     if (values?.search) queryParams.append('search', values.search);
//     if (values?.deadlineFrom) queryParams.append('deadlineFrom', values.deadlineFrom); 
//     if (values?.deadlineTo) queryParams.append('deadlineTo', values.deadlineTo); 
//     if (values?.sortBy) queryParams.append('sortBy', values.sortBy);
//     if (values?.sortOrder) queryParams.append('sortOrder', values.sortOrder);

//     if (values?.filters) {
//       Object.entries(values.filters).forEach(([key, value]) => {
//         if (value !== undefined && value !== null && value !== '') {
//           queryParams.append(key, value.toString());
//         }
//       });
//     }

//     const url = `${BASE_URL}/api/v1/projects?${queryParams.toString()}`; 

//     const response = await fetchData<any>(url, {
//       method: "GET",
//       headers: {
//         "Content-Type": "application/json",
//         "Accept": "application/json",
//         ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       },
//       cache: 'no-store',
//     });

//     // Validated mapping safely fallback arrays matching production object trees
//     return {
//       success: response?.status || response?.success || false,
//       data: response?.data?.projects || response?.data || [], 
//       total: response?.data?.total || 10, 
//       message: response?.message || "Projects fetched successfully",
//     };
//   } catch (error: any) {
//     console.error("getProjectsAction Error:", error);
//     return {
//       success: false,
//       data: [],
//       total: 0,
//       error: error.message || "Failed to fetch projects",
//     };
//   }
// };

// src/actions/change-request/getProjectsAction.ts
import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export const getProjectsAction = async (values?: {
  currentPage?: number;
  pageSize?: number;
  status?: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'DECLINED';
  projectPriority?: 'LOW' | 'MEDIUM' | 'HIGH';
  approverId?: string;
  approvedBy?: string;
  declinedBy?: string;
  organizationId?: string;
  search?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
  sortBy?: 'createdAt' | 'name' | 'status' | 'deadline' | 'updatedAt';
  sortOrder?: 'ASC' | 'DESC';
  filters?: { [key: string]: string | boolean };
}) => { 
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    console.log("🔍 BASE_URL:", BASE_URL);
    
    const token = Cookies.get("accessToken"); 
    console.log("🔑 Token exists:", !!token);
    
    const queryParams = new URLSearchParams();
    
    queryParams.append('currentPage', String(values?.currentPage || 1));
    queryParams.append('pageSize', String(values?.pageSize || 10)); 

    if (values?.status) queryParams.append('status', values.status);
    if (values?.approvalStatus) queryParams.append('approvalStatus', values.approvalStatus); 
    if (values?.projectPriority) queryParams.append('projectPriority', values.projectPriority);
    if (values?.approverId) queryParams.append('approverId', values.approverId);
    if (values?.approvedBy) queryParams.append('approvedBy', values.approvedBy); 
    if (values?.declinedBy) queryParams.append('declinedBy', values.declinedBy); 
    if (values?.organizationId) queryParams.append('organizationId', values.organizationId);
    if (values?.search) queryParams.append('search', values.search);
    if (values?.deadlineFrom) queryParams.append('deadlineFrom', values.deadlineFrom); 
    if (values?.deadlineTo) queryParams.append('deadlineTo', values.deadlineTo); 
    if (values?.sortBy) queryParams.append('sortBy', values.sortBy);
    if (values?.sortOrder) queryParams.append('sortOrder', values.sortOrder);

    if (values?.filters) {
      Object.entries(values.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }

    const url = `${BASE_URL}/api/v1/projects?${queryParams.toString()}`; 
    console.log("🌐 Fetching projects URL:", url);

    const response = await fetchData<any>(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: 'no-store',
    });

    console.log("📦 Full API Response:", response);

    // Debug: Log the structure of the response
    console.log("🔍 Response structure:", {
      hasStatus: !!response?.status,
      hasSuccess: !!response?.success,
      hasData: !!response?.data,
      dataType: typeof response?.data,
      isArray: Array.isArray(response?.data),
      dataLength: response?.data?.length,
      fullData: response?.data,
    });

    // Validated mapping safely fallback arrays matching production object trees
    return {
      success: response?.status || response?.success || false,
      data: response?.data?.projects || response?.data || [], 
      total: response?.data?.total || 10, 
      message: response?.message || "Projects fetched successfully",
    };
  } catch (error: any) {
    console.error("getProjectsAction Error:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch projects",
    };
  }
};