// e.g. src/actions/department/getDepartmentsAction.ts
"use server";

import { cookies } from "next/headers";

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
      search = "",
      organizationId,
    } = values;

    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return {
        success: false,
        data: [],
        total: 0,
        error: "No authentication token found",
      };
    }

    if (!BASE_URL) {
      return {
        success: false,
        data: [],
        total: 0,
        error: "REPORTING_API_BASE_URL not configured",
      };
    }

    const orgId =
      organizationId || cookieStore.get("organizationId")?.value || undefined;

    const queryParams = new URLSearchParams({
      currentPage: String(currentPage),
      pageSize: String(pageSize),
    });

    if (search) {
      queryParams.append("search", search);
    }
    if (orgId) {
      queryParams.append("organizationId", orgId);
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/departments?${queryParams.toString()}`;

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        data: [],
        total: 0,
        error: data.message || `HTTP error! status: ${response.status}`,
      };
    }

    let departmentsArray: Record<string, unknown>[] = [];

    if (data?.data?.departments && Array.isArray(data.data.departments)) {
      departmentsArray = data.data.departments;
    } else if (data?.departments && Array.isArray(data.departments)) {
      departmentsArray = data.departments;
    } else if (Array.isArray(data)) {
      departmentsArray = data;
    }

    const filtered = orgId
      ? departmentsArray.filter(
          (dept) => String(dept.organizationId || "") === orgId,
        )
      : departmentsArray;

    const mappedDepartments = filtered.map((dept) => ({
      id: String(dept.id || ""),
      name: String(dept.name || ""),
      description: String(dept.description || ""),
    }));

    return {
      success: true,
      data: mappedDepartments,
      total: data?.data?.total || data?.total || mappedDepartments.length,
      message: data?.message || "Fetched successfully",
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch departments";
    return {
      success: false,
      data: [],
      total: 0,
      error: message,
    };
  }
};