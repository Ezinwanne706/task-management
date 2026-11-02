// components/OrgIdSync.tsx

"use client";

import { useEffect } from "react";
import Cookies from "js-cookie";

const COOKIE_OPTIONS = {
  expires: 7,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

/**
 * Keeps organization-related IDs available in cookies.
 * Does NOT hardcode org IDs — login/auth must set them.
 * Does NOT use localStorage.
 */
export function OrgIdSync() {
  useEffect(() => {
    try {
      // ---------- organizationId ----------
      let organizationId = Cookies.get("organizationId") || null;

      if (!organizationId && typeof window !== "undefined") {
        const fromSession = sessionStorage.getItem("organizationId");
        if (fromSession) {
          organizationId = fromSession;
          Cookies.set("organizationId", organizationId, COOKIE_OPTIONS);
        }
      }

      if (organizationId && typeof window !== "undefined") {
        sessionStorage.setItem("organizationId", organizationId);
      }

      // ---------- inviteOrgId (optional) ----------
      let inviteOrgId = Cookies.get("inviteOrgId") || null;

      if (!inviteOrgId && typeof window !== "undefined") {
        const fromSession = sessionStorage.getItem("inviteOrgId");
        if (fromSession) {
          inviteOrgId = fromSession;
          Cookies.set("inviteOrgId", inviteOrgId, COOKIE_OPTIONS);
        }
      }

      if (inviteOrgId && typeof window !== "undefined") {
        sessionStorage.setItem("inviteOrgId", inviteOrgId);
      }
    } catch {
      // silent — avoid leaking session details
    }
  }, []);

  return null;
}
