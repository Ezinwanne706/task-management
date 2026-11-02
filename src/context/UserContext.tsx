"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { clearAuthTokens } from "@/actions/auth/tokenStorage";
import { getRoleById } from "@/actions/roles/getRoleById"; 
import { getOneOrganization} from "@/actions/auth/organisationSignUp"; 

interface RealUser {
  userId: string;
  organizationId: string;
  fullName: string;
  roleId: string;
  email?: string;
  dateRegistered?: string;
  userType?: string;
}

interface UserContextType {
  isLoading: boolean;
  logout: () => void;
  realUser: RealUser | null;
  refreshUser: () => Promise<void>;
  roleName: string;
  organizationName: string | null;
}

interface JWTPayload {
  sub?: string;
  id?: string;
  userId?: string;
  email?: string;
  userEmail?: string | string[];
  organizationId?: string;
  orgId?: string;
  userName?: string | string[];
  firstName?: string;
  lastName?: string;
  given_name?: string;
  family_name?: string;
  userRole?: string | string[];
  role?: string;
  roleId?: string;
  userType?: string;
  departmentId?: string;
  [key: string]: unknown;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within a UserProvider");
  return context;
};

function pickString(value: unknown): string {
  if (Array.isArray(value)) return String(value[0] ?? "");
  if (value == null) return "";
  return String(value);
}

function buildUserFromToken(token: string): RealUser | null {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    if (process.env.NODE_ENV !== "production") {
      console.log("[UserContext] Decoded JWT claims:", decoded);
    }

    const userId = pickString(
      decoded.userId || decoded.sub || decoded.id || decoded.nameid,
    );
    if (!userId) return null;

    const organizationId = pickString(
      decoded.organizationId ||
        decoded.orgId ||
        Cookies.get("organizationId") ||
        "",
    );

    const firstName = pickString(decoded.firstName || decoded.given_name);
    const lastName = pickString(decoded.lastName || decoded.family_name);

    let fullName = "";
    if (firstName || lastName) {
      fullName = `${firstName} ${lastName}`.trim();
    } else if (Array.isArray(decoded.userName) && decoded.userName[1]) {
      fullName = String(decoded.userName[1]);
    } else {
      fullName = pickString(decoded.userName) || pickString(decoded.email);
    }

    const email = pickString(decoded.userEmail || decoded.email);
    const roleId = pickString(
      Array.isArray(decoded.userRole)
        ? decoded.userRole[0]
        : decoded.roleId || decoded.userRole || decoded.role,
    );
    const userType = pickString(decoded.userType) || "STAFF";

    return {
      userId,
      organizationId,
      fullName: fullName || "User",
      roleId: roleId || "default-role",
      email,
      userType,
      dateRegistered: undefined,
    };
  } catch {
    return null;
  }
}

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [realUser, setRealUser] = useState<RealUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [roleName, setRoleName] = useState("");
  const [organizationName, setOrganizationName] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    const token = Cookies.get("accessToken");

    if (!token) {
      setRealUser(null);
      setIsLoading(false);
      return;
    }

    // 1) Always resolve identity from JWT (does not depend on users API)
    const fromToken = buildUserFromToken(token);
    if (!fromToken) {
      setRealUser(null);
      setIsLoading(false);
      return;
    }

    setRealUser(fromToken);

    // 2) Optional enrichment from reporting users API (ignore network failures)
    try {
      const response = await getUsersAction({
        pageSize: 100,
        organizationId: fromToken.organizationId || undefined,
      });

      if (response.success && Array.isArray(response.data)) {
        const match = response.data.find(
          (u: User) => String(u.id) === String(fromToken.userId),
        );

        if (match) {
          const enriched: RealUser = {
            userId: match.id ?? fromToken.userId,
            organizationId:
              match.organizationId ?? fromToken.organizationId ?? "",
            fullName:
              `${match.firstName ?? ""} ${match.lastName ?? ""}`.trim() ||
              fromToken.fullName,
            roleId: match.roleId ?? fromToken.roleId,
            email: match.email ?? fromToken.email,
            dateRegistered: match.dateRegistered,
            userType: match.userType ?? fromToken.userType,
          };
          setRealUser(enriched);

          if (typeof window !== "undefined") {
            sessionStorage.setItem("userData", JSON.stringify(enriched));
          }
        }
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const roleId = realUser?.roleId;
  const organizationId = realUser?.organizationId;

  // roleId -> role name
  useEffect(() => {
    // buildUserFromToken falls back to "default-role", so don't call the API with it
    if (!roleId || roleId === "default-role") {
      setRoleName("");
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        // getRoleByIdAction returns RoleDetail directly (no { data } wrapper)
        const res = await getRoleById(roleId);
        const name = res?.name;
        if (!name) {
          console.warn("[UserContext] Role response has no name:", roleId, res);
        }
        if (!cancelled) setRoleName(String(name || roleId).replace(/_/g, " "));
      } catch (err) {
        console.error("[UserContext] Role lookup failed:", roleId, err);
        if (!cancelled) setRoleName(roleId.replace(/_/g, " "));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [roleId]);

  // organizationId -> organisation name
  useEffect(() => {
    if (!organizationId) {
      setOrganizationName(null);
      return;
    }
    let cancelled = false;

    (async () => {
      try {
        // getOneOrganization returns { success, data, message }
        const res: any = await getOneOrganization(organizationId);
        const raw = res?.data ?? res;
        const org = Array.isArray(raw)
          ? raw[0]
          : raw?.organization ?? raw?.organisation ?? raw;

        const name =
          org?.businessName ??
          org?.name ??
          org?.organizationName ??
          org?.organisationName ??
          org?.orgName ??
          org?.companyName ??
          org?.title ??
          null;

        if (!name) {
          console.warn(
            "[UserContext] No organisation name found. Available keys:",
            org ? Object.keys(org) : null,
          );
        }
        if (!cancelled) setOrganizationName(name);
      } catch (err) {
        console.error("[UserContext] Organisation lookup failed:", organizationId, err);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [organizationId]);

  const logout = () => {
    setRealUser(null);
    setRoleName("");
    setOrganizationName(null);
    clearAuthTokens();
    if (typeof window !== "undefined") {
      sessionStorage.clear();
      window.location.href = "/login";
    }
  };

  return (
    <UserContext.Provider
      value={{
        isLoading,
        logout,
        realUser,
        refreshUser,
        roleName,
        organizationName,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};