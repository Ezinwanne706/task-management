// src/actions/auth/tokenStorage.ts
import Cookies from "js-cookie";
import jwt from "jsonwebtoken";

const REFRESH_TOKEN_DAYS = 30; // session length
const ACCESS_COOKIE_BUFFER_SECONDS = 5 * 60; // 5 min buffer beyond JWT expiry

const cookieOptions = (expiresInDays?: number) => ({
  ...(typeof expiresInDays === "number" ? { expires: expiresInDays } : {}),
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
});

export type DecodedUserData = {
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  role: string | null;
  email: string | null;
  organizationId: string | null;
  userId: string | null;
};

export function getAccessToken(): string | null {
  return Cookies.get("accessToken") || null;
}

export function getRefreshToken(): string | null {
  return Cookies.get("refreshToken") || null;
}

export function clearAuthTokens(): void {
  Cookies.remove("accessToken", { path: "/" });
  Cookies.remove("refreshToken", { path: "/" });
  Cookies.remove("userId", { path: "/" });
  Cookies.remove("organizationId", { path: "/" });
  Cookies.remove("userData", { path: "/" });

  if (typeof window !== "undefined") {
    sessionStorage.removeItem("userData");
    sessionStorage.removeItem("userId");
    sessionStorage.removeItem("organizationId");
  }
}

/** Seconds until JWT exp. Negative = already expired. null = unknown/missing */
export function getAccessTokenSecondsRemaining(): number | null {
  const token = getAccessToken();
  if (!token) return null;

  const decoded = jwt.decode(token);
  if (!decoded || typeof decoded === "string" || !decoded.exp) return null;

  return Math.floor((decoded.exp * 1000 - Date.now()) / 1000);
}

export function isAccessTokenExpired(): boolean {
  const remaining = getAccessTokenSecondsRemaining();
  if (remaining === null) return true;
  return remaining <= 0;
}

/** Consider token "stale" if it has < bufferSeconds left. Default 5 min. */
export function isAccessTokenExpiringSoon(bufferSeconds = 5 * 60): boolean {
  const remaining = getAccessTokenSecondsRemaining();
  if (remaining === null) return true;
  return remaining <= bufferSeconds;
}

export function persistTokens(
  accessToken: string,
  refreshToken: string,
  fallbackEmail?: string,
): DecodedUserData {
  const decoded = jwt.decode(accessToken);

  if (!decoded || typeof decoded === "string") {
    throw new Error("Invalid token format");
  }
  if (!decoded.exp) {
    throw new Error("Token does not contain an expiration time");
  }

  // Cookie lifetime = JWT lifetime + buffer, so the browser keeps the cookie
  // around long enough for us to refresh the token.
  const accessMs =
    decoded.exp * 1000 - Date.now() + ACCESS_COOKIE_BUFFER_SECONDS * 1000;
  const accessDays = Math.max(accessMs / (1000 * 60 * 60 * 24), 1 / (24 * 60)); // ≥ 1 minute

  Cookies.set("accessToken", accessToken, cookieOptions(accessDays));

  // Refresh token: long-lived session handle (30 days)
  Cookies.set("refreshToken", refreshToken, cookieOptions(REFRESH_TOKEN_DAYS));

  const userId =
    decoded.userId ||
    decoded.user_id ||
    decoded.sub ||
    decoded.id ||
    decoded.nameid ||
    null;

  if (userId) {
    Cookies.set("userId", String(userId), cookieOptions(REFRESH_TOKEN_DAYS));
  }

  const organizationId =
    decoded.organizationId ||
    decoded.orgId ||
    decoded.OrganizationId ||
    decoded.organisationId ||
    null;

  if (organizationId) {
    Cookies.set(
      "organizationId",
      String(organizationId),
      cookieOptions(REFRESH_TOKEN_DAYS),
    );
  }

  const firstName = decoded.firstName || decoded.given_name || null;
  const lastName = decoded.lastName || decoded.family_name || null;
  const fullName =
    decoded.fullName ||
    decoded.userName ||
    (Array.isArray(decoded.userName) ? decoded.userName[1] : null) ||
    (firstName && lastName ? `${firstName} ${lastName}`.trim() : null);

  const phone = decoded.phone || decoded.phoneNumber || null;

  const emailRaw = decoded.email || decoded.userEmail || fallbackEmail || null;
  const email = Array.isArray(emailRaw) ? emailRaw[0] : emailRaw;

  const roleRaw = decoded.roleName || decoded.role || decoded.userRole || null;
  const role = Array.isArray(roleRaw) ? roleRaw[1] || roleRaw[0] : roleRaw;

  const userData: DecodedUserData = {
    fullName: fullName ? String(fullName) : null,
    firstName: firstName ? String(firstName) : null,
    lastName: lastName ? String(lastName) : null,
    phone: phone ? String(phone) : null,
    role: role ? String(role) : null,
    email: email ? String(email) : null,
    organizationId: organizationId ? String(organizationId) : null,
    userId: userId ? String(userId) : null,
  };

  Cookies.set(
    "userData",
    JSON.stringify(userData),
    cookieOptions(REFRESH_TOKEN_DAYS),
  );

  if (typeof window !== "undefined") {
    sessionStorage.setItem("userData", JSON.stringify(userData));
    if (userId) sessionStorage.setItem("userId", String(userId));
    if (organizationId) {
      sessionStorage.setItem("organizationId", String(organizationId));
    }
  }

  return userData;
}
