'use client';

import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export interface GetRolesParams {
    currentPage?: number;
    pageSize?: number;
    search?: string;
    organizationId?: string | null; 
    status?: 'PENDING' | 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'SUCCESSFUL' | 'FAILED' | string;
}

export async function getRolesAction(params: GetRolesParams = {}) {
    try {
        const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
        const token = Cookies.get("accessToken"); 
        
        const queryParams = new URLSearchParams();
        
        // 1. Pagination (API shows default pageSize is 20, max usually 100)
        queryParams.append('currentPage', String(params.currentPage || 1));
        queryParams.append('pageSize', String(params.pageSize || 100));
        
        // 2. Conditional filters
        if (params.organizationId) queryParams.append('organizationId', params.organizationId);
        if (params.search) queryParams.append('search', params.search);
        if (params.status) queryParams.append('status', params.status);

        // 3. Build URL - ensuring we hit the correct /api/v1 path
        const baseUrl = reportingBase?.endsWith('/') ? reportingBase.slice(0, -1) : reportingBase;
        const url = `${baseUrl}/api/v1/roles?${queryParams.toString()}`;

        const response = await fetchData<any>(url, {
            method: 'GET',
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            cache: 'no-store'
        });

        // 4. MAPPING CRITICAL CHANGE:
        // Swagger shows the array is at 'response.roles', NOT 'response.data.roles'
        return {
            success: response?.status === "Success" || response?.statusCode === 200,
            data: response?.data?.roles || [], 
            total: response?.total || 0,
            message: response?.message || "Roles fetched successfully"
        };
        
    } catch (error: any) {
        console.error("Get Roles Error:", error);
        return { 
            success: false, 
            data: [],
            total: 0,
            message: error.message || "Failed to fetch roles" 
        };
    }
}
// import { fetchData } from "@/utils/fetchData";

// export interface GetRolesParams {
//     currentPage?: number;
//     pageSize?: number;
//     search?: string;
//     organizationId?: string | null; 
//     status?: 'PENDING' | 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'SUCCESSFUL' | 'FAILED' | string;
// }

// export async function getRolesAction(params: GetRolesParams = {}) {
//     const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
//     const queryParams = new URLSearchParams();
    
    
//     if (params.organizationId) {
//         queryParams.append('organizationId', params.organizationId);
//     }
    
//     if (params.currentPage) {
//         queryParams.append('currentPage', params.currentPage.toString());
//     }
    
//     if (params.pageSize) {
//         queryParams.append('pageSize', params.pageSize.toString());
//     }
    
//     if (params.search) {
//         queryParams.append('search', params.search);
//     }
    
//     if (params.status) {
//         queryParams.append('status', params.status);
//     }

//     const queryString = queryParams.toString();
//     const url = `${reportingBase}/api/v1/roles${queryString ? `?${queryString}` : ''}`;

//     try {
//         const response = await fetchData(url, {
//             method: 'GET',
//             headers: { 'Content-Type': 'application/json' },
//             cache: 'no-store' // Useful for reporting data to ensure freshness
//         });

//         return response; 
//     } catch (error: any) {
//         console.error("Get Roles Error:", error);
//         return { 
//             success: false, 
//             status: false,
//             message: error.message || "Failed to fetch roles" 
//         };
//     }
// }
// import { fetchData } from "@/utils/fetchData";

// export interface GetRolesParams {
//     currentPage?: number;
//     pageSize?: number;
//     search?: string;
//     organizationId?: string;
//     status?: 'PENDING' | 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'SUCCESSFUL' | 'FAILED' | string;
// }

// export async function getRolesAction(params: GetRolesParams = {}) {
//     const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

//     const organisation_ID = "OR-ASK0241SCP0HTF"; 
//      const queryParams = new URLSearchParams();
    
//     // Use the hardcoded ID, or fall back to params if you decide to change it later
//     const orgId = params.organizationId || organisation_ID;
//     queryParams.append('organizationId', orgId);
    
//     // Construct query parameters
//     if (params.currentPage) queryParams.append('currentPage', params.currentPage.toString());
//     if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
//     if (params.search) queryParams.append('search', params.search);
//     if (params.organizationId) queryParams.append('organizationId', params.organizationId);
//     if (params.status) queryParams.append('status', params.status);

//     const queryString = queryParams.toString();
//     const url = `${reportingBase}/api/v1/roles${queryString ? `?${queryString}` : ''}`;

//     try {
//         const response = await fetchData(url, {
//             method: 'GET',
//             headers: { 'Content-Type': 'application/json' },
//         });

//         // Assuming fetchData already parses JSON as per previous debugging
//         return response; 
//     } catch (error: any) {
//         console.error("Get Roles Error:", error);
//         return { 
//             success: false, 
//             status: false,
//             message: error.message || "Failed to fetch roles" 
//         };
//     }
// }