// e.g. src/actions/department/createDepartment.ts
"use server";

import { cookies } from "next/headers";

export interface CreateDepartmentResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    id: string;
    departmentName: string;
    description: string;
  };
}

export const createDepartment = async (
  departmentName: string,
  description?: string,
): Promise<CreateDepartmentResponse> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      throw new Error("No access token found. Please log in again.");
    }

    const BASE_URL = process.env.NEXT_PUBLIC_TASKS_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Tasks API base URL is not configured");
    }

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/departments`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        departmentName,
        description: description || "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create department");
    }

    return data;
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create department";
    throw new Error(message);
  }
};