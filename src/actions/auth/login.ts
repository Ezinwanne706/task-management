import Cookies from "js-cookie";
import jwt from "jsonwebtoken";
import {
  getDeviceDetails,
  getLocationWithFallback,
  getIpAddress,
} from "@/utils/deviceDetails";

export interface LoginPayload {
  email: string;
  password: string;
  twoFactorToken?: string[];
  device: undefined | string;
  location: string | null;
  ipAddress: string | null;
}

export interface LoginResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data: {
    accessToken: string;
    refreshToken: string;
  };
}

export const loginUser = async (values: {
  email: string;
  password: string;
  twoFactorToken?: string[];
}): Promise<LoginResponse> => {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    throw new Error("Authentication API base URL is not configured");
  }

  const deviceDetails = getDeviceDetails();
  const location = await getLocationWithFallback();
  const ipAddress = await getIpAddress();

  const payload: LoginPayload = {
    ...values,
    device: deviceDetails.platform,
    location: location ? `${location.latitude},${location.longitude}` : null,
    ipAddress,
  };

  const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const responseData: LoginResponse = await response.json().catch(() => {
    throw new Error("Server returned an invalid response");
  });

  if (!response.ok || !responseData?.status) {
    throw new Error(responseData?.message);
  }

  const accessToken = String(responseData.data.accessToken);
  const refreshToken = String(responseData.data.refreshToken);

  const decodedToken = jwt.decode(accessToken);
  if (!decodedToken || typeof decodedToken === "string") {
    throw new Error("Invalid token format");
  }

  console.log("📋 Full decoded token:", decodedToken);

  if (!decodedToken.exp) {
    throw new Error("Token does not contain an expiration time");
  }

  const expiryHours = Math.ceil(
    (new Date(decodedToken.exp * 1000).getTime() - Date.now()) /
      (1000 * 60 * 60),
  );

  // Set cookies
  Cookies.set("accessToken", accessToken, {
    expires: expiryHours,
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  Cookies.set("refreshToken", refreshToken, {
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  // Extract userId - try multiple possible field names
  const userId = decodedToken.userId ||
                 decodedToken.user_id ||
                 decodedToken.sub ||
                 decodedToken.id ||
                 decodedToken.nameid;

  console.log("👤 Extracted userId:", userId);

  // Store userId in cookie
  if (userId) {
    Cookies.set("userId", userId, {
      expires: expiryHours,
      secure: true,
      sameSite: "strict",
      path: "/",
    });
  }

  const organizationId =
    decodedToken.organizationId ||
    decodedToken.orgId ||
    decodedToken.OrganizationId ||
    decodedToken.organisationId ||
    null;

  const fullName =
    decodedToken.fullName ||
    decodedToken.userName ||
    (decodedToken.firstName && decodedToken.lastName
      ? `${decodedToken.firstName} ${decodedToken.lastName}`.trim()
      : null);

  // Also extract firstName and lastName if available
  const firstName = decodedToken.firstName || decodedToken.given_name || null;
  const lastName = decodedToken.lastName || decodedToken.family_name || null;
  const phone = decodedToken.phone || decodedToken.phoneNumber || null;

  const userData = {
    fullName,
    firstName,
    lastName,
    phone,
    role: decodedToken.roleName ||
          decodedToken.role ||
          decodedToken.userRole ||
          null,
    email: decodedToken.email || values.email,
    organizationId,
    userId, // Store userId in userData as well
  };

  if (typeof window !== "undefined") {
    localStorage.setItem("userData", JSON.stringify(userData));
    
    // Store individual fields for easy access
    if (userId) localStorage.setItem("userId", userId);
    if (firstName) localStorage.setItem("userFirstName", firstName);
    if (lastName) localStorage.setItem("userLastName", lastName);
    if (phone) localStorage.setItem("userPhone", phone);
    if (decodedToken.email) localStorage.setItem("userEmail", decodedToken.email);
    
    if (organizationId) {
      localStorage.setItem("organizationId", organizationId);
      Cookies.set("organizationId", organizationId, {
        secure: true,
        sameSite: "strict",
        path: "/",
      });
    }
  }

  return responseData;
};
