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
    const raw = Cookies.get("userData");
    if (raw) return JSON.parse(raw) as UserData;
  } catch {
    /* ignore */
  }
  return {};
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

      const phone = userData.phoneNumber || userData.phone || "";
      if (phone) setUserPhone(phone);

      if (userData.fullName && userData.fullName !== "User") {
        setUserName(userData.fullName);
      } else if (userData.firstName || userData.lastName) {
        setUserName(
          `${userData.firstName || ""} ${userData.lastName || ""}`.trim(),
        );
      } else if (userData.email) {
        const emailName = userData.email
          .split("@")[0]
          .replace(/[._-]/g, " ")
          .replace(/\b\w/g, (char: string) => char.toUpperCase());
        setUserName(emailName);
      }

      if (userData.role) {
        setUserRole(userData.role);
      } else if (userData.userRole) {
        setUserRole(userData.userRole);
      }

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
      if (detail?.fullName) setUserName(detail.fullName);
      if (detail?.phone) setUserPhone(detail.phone);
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

            <div className="mt-4">
              <h2 className="text-lg font-bold leading-tight text-gray-900">
                {userName}
              </h2>
              <p className="text-sm font-semibold text-blue-600">{userRole}</p>
              {userPhone && (
                <p className="mt-1 text-xs text-gray-400">{userPhone}</p>
              )}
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
                const userData = readUserData();
                if (userData.fullName) setUserName(userData.fullName);
                if (userData.role) setUserRole(userData.role);
                const phone = userData.phoneNumber || userData.phone || "";
                if (phone) setUserPhone(phone);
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