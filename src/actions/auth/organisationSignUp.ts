import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

export interface CreateOrganisationPayload {
  businessName: string;
  adminName: string;
  adminLastName: string;
  contactEmail: string;
  contactPhoneNumber: string;
}

export async function signupOrganization(values: CreateOrganisationPayload) {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    throw new Error("Authentication API is not configured");
  }

  const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/create-organisation`;
  const token = Cookies.get("accessToken");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(values),
    cache: "no-store",
  });

  const text = await response.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text || "Invalid server response" };
  }

  if (!response.ok || data.status === false) {
    throw new Error(data.message || `Error: ${response.statusText}`);
  }

  return data;
}


export async function getOneOrganization(id: string) {
    const reportingBase = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

    if (!id) {
        return { 
            success: false, 
            message: "User ID is required" 
        };
    }

    const url = `${reportingBase}/api/v1/organizations/${id}`;

    try {
        const response = await fetchData<any>(url, {
            method: 'GET',
            headers: { 
                'Content-Type': 'application/json',
                // Add any auth headers if required by your utility
            },
            cache: 'no-store' // Ensures we get the latest profile data
        });
        return {
            success: response?.status === true || response?.statusCode === 200,
            data: response?.data || null,
            message: response?.message || "User fetched successfully",
            statusCode: response?.statusCode || 200
        };

    } catch (error: any) {
        console.error(`Error fetching user ${id}:`, error);
        return { 
            success: false, 
            status: false,
            message: error.message || "Failed to fetch user details",
            error: error
        };
    }
}