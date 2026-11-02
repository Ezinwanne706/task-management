// src/actions/department/getDepartments.ts
"use server";

import { cookies } from "next/headers";

export interface Department {
  id: string;
  name: string;
  description?: string;
}

export async function getDepartments(): Promise<Department[]> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    const orgId = cookieStore.get("organizationId")?.value;

    if (!token) {
      return [];
    }

    if (!orgId) {
      return [];
    }

    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    if (!BASE_URL) {
      return [];
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/departments?organizationId=${encodeURIComponent(orgId)}&pageSize=100`;

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    let departmentsArray: unknown[] = [];
    if (data?.data?.departments && Array.isArray(data.data.departments)) {
      departmentsArray = data.data.departments;
    } else if (data?.departments && Array.isArray(data.departments)) {
      departmentsArray = data.departments;
    } else if (data?.data && Array.isArray(data.data)) {
      departmentsArray = data.data;
    } else if (data?.items && Array.isArray(data.items)) {
      departmentsArray = data.items;
    } else if (Array.isArray(data)) {
      departmentsArray = data;
    }

    return departmentsArray.map((raw) => {
      const dept = raw as Record<string, unknown>;
      return {
        id: String(dept.id || dept.departmentId || ""),
        name: String(dept.name || dept.departmentName || ""),
        description: String(dept.description || ""),
      };
    });
  } catch {
    return [];
  }
}