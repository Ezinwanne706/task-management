// src/actions/roles/createRoleAction.ts
"use server";

import { fetchData } from "@/utils/fetchData";
import { cookies } from "next/headers";

export interface CreateRolePayload {
  name: string;
  permissions: string[];
}

export interface CreateRoleResponse {
  success: boolean;
  status: boolean;
  message: string;
  data: {
    id: string;
    name: string;
    organizationId: string;
  } | null;
}

export async function createRoleAction(
  payload: CreateRolePayload,
): Promise<CreateRoleResponse> {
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
        data: null,
      };
    }

    const requestBody = {
      orgId,
      name: payload.name,
      permissions: payload.permissions.map((perm) => ({
        permissionName: perm,
      })),
    };

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/create-role`;

    const response = await fetchData<{
      status: boolean;
      message: string;
      data: {
        id: string;
        name: string;
        organizationId: string;
      };
    }>(endpoint, {
      method: "POST",
      body: JSON.stringify(requestBody),
    });

    if (!response) {
      return {
        success: false,
        status: false,
        message: "No response from server",
        data: null,
      };
    }

    if (!response.status) {
      return {
        success: false,
        status: false,
        message: response.message || "Failed to create role",
        data: null,
      };
    }

    return {
      success: true,
      status: true,
      message: response.message || "Role created successfully",
      data: response.data,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create role";
    return {
      success: false,
      status: false,
      message,
      data: null,
    };
  }
}