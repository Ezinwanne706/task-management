// src/actions/roles/getAllRolesAuth.ts
"use server";

import { fetchData } from "@/utils/fetchData";
import { cookies } from "next/headers";

export interface Role {
  id: string;
  name: string;
  createdAt?: string;
  status?: string;
  permissions?: string[];
}

export interface GetRolesResponse {
  success: boolean;
  status: boolean;
  message: string;
  data: Role[];
}

export async function getAllRolesAuth({
  pageSize = 50,
}: { pageSize?: number } = {}): Promise<GetRolesResponse> {
  try {
    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const cookieStore = await cookies();
    const orgId = cookieStore.get("organizationId")?.value;

    if (!orgId) {
      return {
        success: false,
        status: false,
        message: "Organization ID not found. Please log in again.",
        data: [],
      };
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/list-roles?orgId=${encodeURIComponent(orgId)}&pageSize=${pageSize}`;

    const response = await fetchData<{
      status: boolean;
      message: string;
      data: Role[] | { roles: Role[]; content?: Role[]; items?: Role[] };
    }>(endpoint, {
      method: "GET",
      cache: "no-store",
    });

    if (!response) {
      return {
        success: false,
        status: false,
        message: "Failed to fetch roles",
        data: [],
      };
    }

    if (!response.status) {
      return {
        success: false,
        status: false,
        message: response.message || "Failed to fetch roles",
        data: [],
      };
    }

    let rolesArray: Role[] = [];
    if (response.data) {
      if (Array.isArray(response.data)) {
        rolesArray = response.data;
      } else if (response.data.roles) {
        rolesArray = response.data.roles;
      } else if (response.data.content) {
        rolesArray = response.data.content;
      } else if (response.data.items) {
        rolesArray = response.data.items;
      }
    }

    return {
      success: true,
      status: true,
      message: response.message || "Roles fetched successfully",
      data: rolesArray,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch roles";
    return {
      success: false,
      status: false,
      message,
      data: [],
    };
  }
}