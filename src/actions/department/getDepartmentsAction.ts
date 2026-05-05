/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { cookies } from 'next/headers';

export const getDepartmentsAction = async (values: {
  currentPage?: number;
  pageSize?: number;
  search?: string;
  organizationId?: string;
  filters?: { [key: string]: string | boolean };
}) => {
  try {
    const { 
      currentPage = 1, 
      pageSize = 100, 
      search = '', 
      organizationId 
    } = values;
    
    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const cookieStore = await cookies();
    const token = cookieStore.get('accessToken')?.value;

    if (!token) {
      console.error("No token found");
      return {
        success: false,
        data: [],
        total: 0,
        error: "No authentication token found"
      };
    }

    if (!BASE_URL) {
      console.error("REPORTING_API_BASE_URL not configured");
      return {
        success: false,
        data: [],
        total: 0,
        error: "REPORTING_API_BASE_URL not configured"
      };
    }

    // Build query parameters properly
    const queryParams = new URLSearchParams({
      currentPage: String(currentPage),
      pageSize: String(pageSize),
      search: search || '',
    });

    // ✅ Force organizationId if provided (this is the most important part)
    if (organizationId) {
      queryParams.append("organizationId", organizationId);
    } else {
      // Fallback: try to get from cookies if not passed
      const orgIdFromCookie = cookieStore.get('organizationId')?.value;
      if (orgIdFromCookie) {
        queryParams.append("organizationId", orgIdFromCookie);
      }
    }

    const query = queryParams.toString();
    const endpoint = `${BASE_URL}/api/v1/departments${query ? `?${query}` : ''}`;

    console.log("📍 Fetching departments from:", endpoint);
    console.log("📌 With organizationId:", organizationId || cookieStore.get('organizationId')?.value);

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    const data = await response.json();
    console.log("📡 Raw Departments API response:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      return {
        success: false,
        data: [],
        total: 0,
        error: data.message || `HTTP error! status: ${response.status}`
      };
    }

    // Extract departments safely
    let departmentsArray: any[] = [];

    if (data?.data?.departments && Array.isArray(data.data.departments)) {
      departmentsArray = data.data.departments;
    } else if (data?.departments && Array.isArray(data.departments)) {
      departmentsArray = data.departments;
    } else if (Array.isArray(data)) {
      departmentsArray = data;
    }

    // Filter on frontend as safety net (in case backend is not filtering properly)
    const filteredDepartments = organizationId 
      ? departmentsArray.filter((dept: any) => dept.organizationId === organizationId)
      : departmentsArray;

    // Map to clean format for dropdown
    const mappedDepartments = filteredDepartments.map((dept: any) => ({
      id: dept.id,
      name: dept.name,
      description: dept.description || '',
    }));

    console.log(`✅ Fetched and filtered ${mappedDepartments.length} departments for org: ${organizationId}`);

    return {
      success: true,
      data: mappedDepartments,
      total: data?.data?.total || data?.total || mappedDepartments.length,
      message: data?.message || "Fetched successfully"
    };

  } catch (error: any) {
    console.error("GET DEPARTMENTS ERROR:", error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error.message || "Failed to fetch departments"
    };
  }
};