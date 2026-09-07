// utils/client-storage.ts
"use client";

import Cookies from "js-cookie";

const COOKIE_OPTS = {
  expires: 7,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
};

export function setOrganizationId(orgId: string) {
  if (typeof window === "undefined") return;
  Cookies.set("organizationId", orgId, COOKIE_OPTS);
}

export function getOrganizationId(): string | null {
  if (typeof window === "undefined") return null;
  return Cookies.get("organizationId") || null;
}

export function setUserData(
  fullName: string,
  role: string,
  email: string,
  organizationId: string,
) {
  if (typeof window === "undefined") return;

  const userData = { fullName, role, email, organizationId };
  Cookies.set("userData", JSON.stringify(userData), COOKIE_OPTS);
  Cookies.set("userName", fullName, COOKIE_OPTS);
  Cookies.set("userRole", role, COOKIE_OPTS);
  Cookies.set("userEmail", email, COOKIE_OPTS);
  if (organizationId) {
    Cookies.set("organizationId", organizationId, COOKIE_OPTS);
  }
}

export function getUserData(): {
  fullName?: string;
  role?: string;
  email?: string;
  organizationId?: string;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = Cookies.get("userData");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}