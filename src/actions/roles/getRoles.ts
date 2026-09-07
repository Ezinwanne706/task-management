// src/actions/roles/getRoles.ts
"use server";

import { cookies } from "next/headers";

export interface Role {
  id: string;
  name: string;
  organizationId: string;
}

export const getRoles = async (): Promise<Role[]> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      return [];
    }

    const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
    if (!BASE_URL) {
      return [];
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/roles`;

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

    if (data?.data?.roles && Array.isArray(data.data.roles)) {
      return data.data.roles;
    }
    if (data?.data && Array.isArray(data.data)) {
      return data.data;
    }
    if (data?.roles && Array.isArray(data.roles)) {
      return data.roles;
    }
    if (Array.isArray(data)) {
      return data;
    }

    return [];
  } catch {
    return [];
  }
};