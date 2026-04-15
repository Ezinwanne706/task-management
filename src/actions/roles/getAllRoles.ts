/* eslint-disable @typescript-eslint/no-explicit-any */

import { fetchData } from "@/utils/fetchData";

export interface GetRolesParams {
    currentPage?: number;
    pageSize?: number;
    search?: string;
    organizationId?: string | null; // Explicitly allow null
    status?: 'PENDING' | 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'SUCCESSFUL' | 'FAILED' | string;
}

export async function getRolesAction(params: GetRolesParams = {}) {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const queryParams = new URLSearchParams();
    
    /**
     * Build query parameters dynamically.
     * We only append if the value is truthy (exists and isn't an empty string).
     */
    if (params.organizationId) {
        queryParams.append('organizationId', params.organizationId);
    }
    
    if (params.currentPage) {
        queryParams.append('currentPage', params.currentPage.toString());
    }
    
    if (params.pageSize) {
        queryParams.append('pageSize', params.pageSize.toString());
    }
    
    if (params.search) {
        queryParams.append('search', params.search);
    }
    
    if (params.status) {
        queryParams.append('status', params.status);
    }

    const queryString = queryParams.toString();
    const url = `${reportingBase}/api/v1/roles${queryString ? `?${queryString}` : ''}`;

    try {
        const response = await fetchData(url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store' // Useful for reporting data to ensure freshness
        });

        return response; 
    } catch (error: any) {
        console.error("Get Roles Error:", error);
        return { 
            success: false, 
            status: false,
            message: error.message || "Failed to fetch roles" 
        };
    }
}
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