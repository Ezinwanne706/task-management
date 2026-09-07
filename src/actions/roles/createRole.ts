// actions/roles/createRole.ts
"use server";

import { cookies } from "next/headers";

export interface CreateRoleResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    id: string;
    organizationId: string;
    name: string;
  };
}

export async function createRole(
  roleName: string,
  permissions: string[] = [],
): Promise<CreateRoleResponse> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;
    const orgId = cookieStore.get("organizationId")?.value;

    if (!token) {
      throw new Error("No access token found. Please log in again.");
    }
    if (!orgId) {
      throw new Error("Organization ID not found. Please log in again.");
    }

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/create-role`;

    const payload = {
      orgId,
      name: roleName.toUpperCase().trim(),
      permissions: permissions.map((permissionName) => ({ permissionName })),
    };

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.message?.includes("already exists")) {
        throw new Error(`Role "${roleName}" already exists`);
      }
      throw new Error(data.message || "Failed to create role");
    }

    if (data.status === true) {
      return data;
    }

    throw new Error(data.message || "Failed to create role");
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create role";
    throw new Error(message);
  }
}