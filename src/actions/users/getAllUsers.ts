// import Cookies from "js-cookie";

// export const getAllUsers = async (values: {
//   merchantId?: string;
//   pagenumber?: number;
//   pagesize?: number;
//   filters?: { [key: string]: string };
// }) => {
//   const { merchantId, pagenumber, pagesize, filters } = values;
//   const BASE_URL = process.env.NEXT_PUBLIC_REPORTS_API_BASE_URL;

//   const queryParams = new URLSearchParams({
//     merchantId: String(merchantId),
//     pagenumber: String(pagenumber),
//     pagesize: String(pagesize),
//     ...filters,
//   });
//   const query = queryParams.toString();

//   if (filters) {
//     Object.entries(filters).forEach(([key, value]) => {
//       if (value) {
//         queryParams.append(key, value);
//       }
//     });
//   }
//   const endpoint = `${BASE_URL}/api/v1/reports/users/merchant-users?${query}`;

//   const token = Cookies.get("accessToken");

//   const response = await fetch(endpoint, {
//     method: "GET",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//   });

//   if (!response.ok) {
//     const errorData = await response.json().catch(() => ({}));
//     throw new Error(
//       errorData.message || `HTTP error! status: ${response.status}`
//     );
//   }

//   const data = await response.json();

//   return {
//     items: data.data.items || [],
//     currentPage: data.data.currentPage || 0,
//     totalItems: data.data.totalItems || 0,
//     pageSize: data.data.pageSize || 0,
//     totalPages: data.data.totalPages || 0,
//   };
// };

'use client';

import { fetchData } from '@/utils/fetchData';

export interface GetUsersParams {
  currentPage?: number;
  pageSize?: number;
  search?: string; // Searches email, firstName, lastName
  status?: 'PENDING' | 'INACTIVE' | 'ACTIVE' | 'SUSPENDED' | 'SUCCESSFUL' | 'FAILED';
  userType?: 'PLATFORMSTAFF' | 'ORGANIZATIONSTAFF' | 'USER' | 'ORGANIZATION';
  organizationId?: string;
  departmentId?: string;
  roleId?: string;
}

export interface User {
  [x: string]: any;
  id: string;
  firstName: string;
  lastName: string;
  status: string;
  userType: string;
  phoneNumber?: string;
  organizationId?: string | null;
  departmentId?: string | null;
  roleId: string;
  dateRegistered: string;
}

export async function getUsersAction(params: GetUsersParams = {}) {
  try {
    // Using the Reporting API base URL as seen in your Curl request
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    
    const query = new URLSearchParams();
    
    // Build query string from params
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.append(key, value.toString());
      }
    });

    const url = `${BASE_URL}/api/v1/users?${query.toString()}`;

    const response = await fetchData<any>(url, {
      method: 'GET',
      headers: {
        'accept': 'application/json',
      },
      cache: 'no-store', // Reporting data should be fresh
    });

    // Based on your JSON response: { data: { users: [...] } }
    const usersList = response?.data?.users || [];
    
    return {
      success: response?.status || false,
      data: Array.isArray(usersList) ? (usersList as User[]) : [],
      total: response?.data?.total || 0,
      pagination: {
        currentPage: response?.data?.currentPage,
        pageSize: response?.data?.pageSize,
        totalPages: response?.data?.totalPages
      },
      message: response?.message || "Users fetched successfully"
    };

  } catch (error: any) {
    console.error("getUsersAction Error:", error.message);
    return {
      success: false,
      data: [],
      error: error.message || "Failed to fetch users"
    };
  }
}
