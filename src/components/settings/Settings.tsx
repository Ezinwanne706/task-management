"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { User, Lock, Camera, Settings, Loader2 } from "lucide-react";
import ProfileForm from "@/components/settings/ProfileForm";
import PasswordForm from "@/components/settings/PasswordForm";
import { useToast } from "@/components/ui/toast";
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

/** true if string looks like it contains an email */
function looksLikeEmail(value: string): boolean {
  return /@/.test(value);
}

/**
 * Build a clean display name.
 * Prefer first + last. Never show email as the name.
 */
function resolveDisplayName(userData: UserData): string {
  const first = (userData.firstName || "").trim();
  const last = (userData.lastName || "").trim();
  const fromParts = `${first} ${last}`.trim();
  if (fromParts) return fromParts;

  let full = (userData.fullName || "").trim();

  // Bad values like: "email@x.com,ONYEKACHI NGWOBIA" or pure email
  if (full && looksLikeEmail(full)) {
    // Try segment after comma/pipe if present
    const afterSep = full.split(/[,|;]/)[1]?.trim();
    if (afterSep && !looksLikeEmail(afterSep)) {
      full = afterSep;
    } else {
      full = "";
    }
  }

  if (full && full !== "User") return full;

  // Last resort: prettify local-part of email (not the full address)
  const email = (userData.email || "").trim();
  if (email.includes("@")) {
    return email
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  return "User";
}

function resolveRole(userData: UserData): string {
  const role = (userData.role || userData.userRole || "").trim();
  return role || "Organization";
}

export default function SettingsComponent() {
  const { showToast } = useToast();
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

      setUserName(resolveDisplayName(userData));
      setUserRole(resolveRole(userData));

      const phone = (userData.phoneNumber || userData.phone || "").trim();
      setUserPhone(phone);

      const savedAvatar = Cookies.get("userAvatar");
      if (savedAvatar) setAvatar(savedAvatar);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUserData();

    const handleUserLogin = () => loadUserData();

    const handleProfileUpdate = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail?.fullName && !looksLikeEmail(String(detail.fullName))) {
        setUserName(String(detail.fullName));
      }
      if (detail?.firstName || detail?.lastName) {
        const n =
          `${detail.firstName || ""} ${detail.lastName || ""}`.trim();
        if (n) setUserName(n);
      }
      if (detail?.phone) setUserPhone(String(detail.phone));
      loadUserData();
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
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={40} />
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
        <div className="rounded-3xl bg-blue-100 p-4 text-blue-600 shadow-sm shadow-blue-50">
          <Settings size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900">Settings</h1>
          <p className="font-medium text-gray-400">
            Update your profile and preferences
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-12 py-4 md:flex-row">
        <aside className="w-full space-y-8 md:w-72">
          <div className="flex flex-col items-center rounded-3xl border border-gray-100 bg-white p-6 text-center shadow-sm">
            <div className="group relative">
              <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-blue-50 shadow-md">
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
                className="absolute bottom-0 right-0 scale-90 cursor-pointer rounded-full bg-blue-600 p-2.5 text-white opacity-0 shadow-lg transition-all hover:bg-blue-700 group-hover:scale-100 group-hover:opacity-100"
              >
                <Camera size={14} />
              </button>
            </div>

            <div className="mt-4 space-y-1">
              {/* Name only — never email */}
              <h2 className="text-lg font-bold leading-tight text-gray-900">
                {userName}
              </h2>
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
                {userRole}
              </p>
              {userPhone ? (
                <p className="text-xs text-gray-400">{userPhone}</p>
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
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="min-h-125 flex-1 rounded-[2.5rem] border border-gray-100 bg-white p-10 shadow-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-black capitalize text-gray-900">
              {tab} Settings
            </h1>
            <div className="mt-2 h-1.5 w-10 rounded-full bg-blue-600" />
          </div>

          {tab === "profile" && (
            <ProfileForm
              onSave={() => {
                showToast("Profile updated successfully!", "success");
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