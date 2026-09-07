// e.g. src/actions/.../inviteUser.ts
"use server";

import { cookies } from "next/headers";

export interface InviteUserResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: unknown;
}

export interface InviteUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  userType: string;
  departmentId: string;
  roleId: string;
}

function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    return "+234" + cleaned.slice(1);
  }
  if (cleaned.startsWith("234") && cleaned.length === 12) {
    return "+" + cleaned;
  }
  if (phone.startsWith("+") && phone.length >= 10) {
    return phone.replace(/\s/g, "");
  }
  if (cleaned.length === 10 && !cleaned.startsWith("0")) {
    return "+234" + cleaned;
  }
  if (!phone.startsWith("+")) {
    return "+" + cleaned;
  }
  return phone.replace(/\s/g, "");
}

export const inviteUser = async (
  payload: InviteUserPayload,
): Promise<InviteUserResponse> => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
      throw new Error("No access token found. Please log in again.");
    }

    const validUserTypes = ["MANAGEMENTSTAFF", "TEAMLEAD"];
    const userType = payload.userType?.toUpperCase().trim();

    if (!userType) {
      throw new Error(
        "User type is required. Must be either MANAGEMENTSTAFF or TEAMLEAD",
      );
    }
    if (!validUserTypes.includes(userType)) {
      throw new Error(
        `Invalid user type: "${userType}". Allowed values: MANAGEMENTSTAFF, TEAMLEAD`,
      );
    }
    if (!payload.departmentId) {
      throw new Error("Department ID is required");
    }
    if (!payload.roleId) {
      throw new Error("Role ID is required");
    }

    const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
    if (!BASE_URL) {
      throw new Error("Authentication API base URL is not configured");
    }

    const fullPayload = {
      firstName: payload.firstName.toUpperCase(),
      lastName: payload.lastName.toUpperCase(),
      email: payload.email.toLowerCase(),
      phoneNumber: formatPhoneNumber(payload.phoneNumber),
      userType,
      departmentId: payload.departmentId,
      roleId: payload.roleId,
    };

    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/invitation/invite-user`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(fullPayload),
    });

    const responseText = await response.text();
    let data: InviteUserResponse;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(`Invalid response: ${responseText}`);
    }

    if (data.status === true) {
      return data;
    }

    throw new Error(data.message || "Failed to invite user");
  } catch (error: unknown) {
    throw error instanceof Error
      ? error
      : new Error("Failed to invite user");
  }
};