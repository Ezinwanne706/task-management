"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { User, Lock, Camera, Settings, Loader2 } from "lucide-react";
import ProfileForm from "@/components/settings/ProfileForm";
import PasswordForm from "@/components/settings/PasswordForm";
import { useToast } from "@/components/ui/toast";
import { useUser } from "@/context/UserContext";
import Cookies from "js-cookie";
import Image from "next/image";

type UserData = {
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  role?: string;
  userRole?: string;
};

function readUserData(): UserData {
  try {
    const fromCookie = Cookies.get("userData");
    if (fromCookie) return JSON.parse(fromCookie) as UserData;
  } catch {
    /* ignore */
  }

  try {
    if (typeof window !== "undefined") {
      const fromSession = sessionStorage.getItem("userData");
      if (fromSession) return JSON.parse(fromSession) as UserData;
    }
  } catch {
    /* ignore */
  }

  return {};
}

function looksLikeEmail(value: string): boolean {
  return /@/.test(value);
}

function resolveDisplayName(
  userData: UserData,
  contextFullName?: string | null,
): string {
  // Prefer live context (same source as header)
  const fromContext = (contextFullName || "").trim();
  if (fromContext && !looksLikeEmail(fromContext) && fromContext !== "User") {
    return fromContext;
  }

  const first = (userData.firstName || "").trim();
  const last = (userData.lastName || "").trim();
  const fromParts = `${first} ${last}`.trim();
  if (fromParts) return fromParts;

  let full = (userData.fullName || "").trim();

  if (full && looksLikeEmail(full)) {
    const afterSep = full.split(/[,|;]/)[1]?.trim();
    if (afterSep && !looksLikeEmail(afterSep)) {
      full = afterSep;
    } else {
      full = "";
    }
  }

  if (full && full !== "User") return full;

  const email = (userData.email || "").trim();
  if (email.includes("@")) {
    return email
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  return "User";
}

function resolveRole(userData: UserData, contextRole?: string | null): string {
  const fromContext = (contextRole || "").trim();
  if (fromContext) return fromContext;
  const role = (userData.role || userData.userRole || "").trim();
  return role || "Organization";
}

export default function SettingsComponent() {
  const { showToast } = useToast();
  const { realUser, roleName, refreshUser } = useUser();

  const [tab, setTab] = useState("profile");
  const [userName, setUserName] = useState("User");
  const [userRole, setUserRole] = useState("Organization");
  const [userPhone, setUserPhone] = useState("");
  const [avatar, setAvatar] = useState("/Avatar (2).svg");
  const [loading, setLoading] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadUserData = useCallback(() => {
    setLoading(true);
    try {
      const userData = readUserData();
      setUserName(resolveDisplayName(userData, realUser?.fullName));
      setUserRole(resolveRole(userData, roleName));
      const phone = (userData.phoneNumber || userData.phone || "").trim();
      setUserPhone(phone);
      const savedAvatar = Cookies.get("userAvatar");
      if (savedAvatar) setAvatar(savedAvatar);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [realUser?.fullName, roleName]);

  // Keep sidebar in sync when context updates (e.g. after profile save)
  useEffect(() => {
    if (realUser?.fullName) {
      const name = realUser.fullName.trim();
      if (name && !looksLikeEmail(name)) {
        setUserName(name);
      }
    }
    if (roleName) {
      setUserRole(roleName);
    }
  }, [realUser?.fullName, roleName]);

  useEffect(() => {
    loadUserData();

    const handleUserLogin = () => loadUserData();

    const handleProfileUpdate = (event: Event) => {
      const detail = (event as CustomEvent).detail as {
        fullName?: string;
        firstName?: string;
        lastName?: string;
        phone?: string;
      };

      if (detail?.firstName || detail?.lastName) {
        const n = `${detail.firstName || ""} ${detail.lastName || ""}`.trim();
        if (n) setUserName(n);
      } else if (detail?.fullName && !looksLikeEmail(String(detail.fullName))) {
        setUserName(String(detail.fullName));
      }
      if (detail?.phone) setUserPhone(String(detail.phone));

      // Persist so cookie/session match header + form
      try {
        const existing = readUserData();
        const next: UserData = {
          ...existing,
          firstName: detail?.firstName ?? existing.firstName,
          lastName: detail?.lastName ?? existing.lastName,
          fullName:
            detail?.fullName ||
            `${detail?.firstName || existing.firstName || ""} ${detail?.lastName || existing.lastName || ""}`.trim() ||
            existing.fullName,
          phone: detail?.phone ?? existing.phone,
          phoneNumber: detail?.phone ?? existing.phoneNumber,
        };
        const serialized = JSON.stringify(next);
        Cookies.set("userData", serialized, {
          expires: 7,
          sameSite: "lax",
          path: "/",
        });
        sessionStorage.setItem("userData", serialized);
      } catch {
        /* ignore */
      }
    };

    window.addEventListener("user-login", handleUserLogin);
    window.addEventListener("profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener("user-login", handleUserLogin);
      window.removeEventListener("profile-updated", handleProfileUpdate);
    };
  }, [loadUserData]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const avatarUrl = reader.result as string;
      setAvatar(avatarUrl);
      Cookies.set("userAvatar", avatarUrl, {
        expires: 7,
        secure: true,
        sameSite: "lax",
        path: "/",
      });
      showToast("Profile picture uploaded successfully!", "success");
    };
    reader.readAsDataURL(file);
  };

  const menu = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)]">
        <Loader2 className="animate-spin text-[var(--pt-accent)]" size={40} />
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-8">
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleImageUpload}
      />

      <div className="flex items-center gap-4">
        <div className="rounded-3xl bg-[var(--pt-accent-soft)] p-4 text-[var(--pt-accent)] shadow-sm">
          <Settings size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-[var(--pt-text)]">
            Settings
          </h1>
          <p className="font-medium text-[var(--pt-muted)]">
            Update your profile and preferences
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-12 py-4 md:flex-row">
        <aside className="w-full space-y-8 md:w-72">
          <div className="flex flex-col items-center rounded-3xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 text-center shadow-sm">
            <div className="group relative">
              <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-[var(--pt-accent-soft)] shadow-md">
                <Image
                  src={avatar}
                  alt={userName}
                  width={96}
                  height={96}
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 scale-90 cursor-pointer rounded-full bg-[var(--pt-accent)] p-2.5 text-white opacity-0 shadow-lg transition-all hover:opacity-90 group-hover:scale-100 group-hover:opacity-100"
              >
                <Camera size={14} />
              </button>
            </div>

            <div className="mt-4 space-y-1">
              <h2 className="text-lg font-bold leading-tight text-[var(--pt-text)]">
                {userName}
              </h2>
              <p className="text-sm font-semibold uppercase tracking-wide text-[var(--pt-accent)]">
                {userRole}
              </p>
              {userPhone ? (
                <p className="text-xs text-[var(--pt-muted)]">{userPhone}</p>
              ) : null}
            </div>
          </div>

          <nav className="space-y-1">
            {menu.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all ${
                  tab === item.id
                    ? "bg-[var(--pt-accent)] text-white shadow-lg"
                    : "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-h-125 flex-1 rounded-[2.5rem] border border-[var(--pt-border)] bg-[var(--pt-surface)] p-10 shadow-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-black capitalize text-[var(--pt-text)]">
              {tab} Settings
            </h1>
            <div className="mt-2 h-1.5 w-10 rounded-full bg-[var(--pt-accent)]" />
          </div>

          {tab === "profile" && (
            <ProfileForm
              onSave={async () => {
                showToast("Profile updated successfully!", "success");
                await refreshUser?.();
                loadUserData();
              }}
            />
          )}

          {tab === "security" && (
            <PasswordForm
              onSave={() =>
                showToast("Password changed successfully!", "success")
              }
            />
          )}
        </main>
      </div>
    </div>
  );
}