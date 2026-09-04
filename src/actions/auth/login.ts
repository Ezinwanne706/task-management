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
  location?: string | null;
  ipAddress?: string | null;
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

const cookieOptions = (expiresHours?: number) => ({
  ...(expiresHours ? { expires: expiresHours / 24 } : {}), // js-cookie expires is in days
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
});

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
    throw new Error(responseData?.message || "Login failed");
  }

  const accessToken = String(responseData.data.accessToken);
  const refreshToken = String(responseData.data.refreshToken);

  const decodedToken = jwt.decode(accessToken);
  if (!decodedToken || typeof decodedToken === "string") {
    throw new Error("Invalid token format");
  }

  if (!decodedToken.exp) {
    throw new Error("Token does not contain an expiration time");
  }

  const expiryHours = Math.max(
    1,
    Math.ceil(
      (new Date(decodedToken.exp * 1000).getTime() - Date.now()) /
        (1000 * 60 * 60),
    ),
  );

  // Auth tokens → cookies only
  Cookies.set("accessToken", accessToken, cookieOptions(expiryHours));
  Cookies.set("refreshToken", refreshToken, cookieOptions(expiryHours));

  const userId =
    decodedToken.userId ||
    decodedToken.user_id ||
    decodedToken.sub ||
    decodedToken.id ||
    decodedToken.nameid ||
    null;

  if (userId) {
    Cookies.set("userId", String(userId), cookieOptions(expiryHours));
  }

  const organizationId =
    decodedToken.organizationId ||
    decodedToken.orgId ||
    decodedToken.OrganizationId ||
    decodedToken.organisationId ||
    null;

  if (organizationId) {
    Cookies.set(
      "organizationId",
      String(organizationId),
      cookieOptions(expiryHours),
    );
  }

  const firstName = decodedToken.firstName || decodedToken.given_name || null;
  const lastName = decodedToken.lastName || decodedToken.family_name || null;
  const fullName =
    decodedToken.fullName ||
    decodedToken.userName ||
    (firstName && lastName ? `${firstName} ${lastName}`.trim() : null);
  const phone = decodedToken.phone || decodedToken.phoneNumber || null;

  const userData = {
    fullName,
    firstName,
    lastName,
    phone,
    role:
      decodedToken.roleName ||
      decodedToken.role ||
      decodedToken.userRole ||
      null,
    email: decodedToken.email || values.email,
    organizationId: organizationId ? String(organizationId) : null,
    userId: userId ? String(userId) : null,
  };

  // Non-token profile data → sessionStorage only (not localStorage)
  if (typeof window !== "undefined") {
    sessionStorage.setItem("userData", JSON.stringify(userData));
    if (userId) sessionStorage.setItem("userId", String(userId));
    if (organizationId) {
      sessionStorage.setItem("organizationId", String(organizationId));
    }
  }

  return responseData;
};
