"use client";

import { useState, useEffect } from "react";
import { Save, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import Cookies from "js-cookie";
import { useToast } from "@/components/ui/toast";
import { editUser } from "@/actions/users/editUser";
import { useUser } from "@/context/UserContext";
import { jwtDecode } from "jwt-decode";

interface ProfileFormProps {
  onSave: () => void;
}

interface JWTPayload {
  sub?: string;
  id?: string;
  userId?: string;
  email?: string;
  userEmail?: string;
  firstName?: string;
  lastName?: string;
  given_name?: string;
  family_name?: string;
  phone?: string;
  phoneNumber?: string;
  [key: string]: unknown;
}

type StoredUserData = {
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  role?: string;
  userRole?: string;
  [key: string]: unknown;
};

function readStoredUserData(): StoredUserData {
  try {
    const fromCookie = Cookies.get("userData");
    if (fromCookie) return JSON.parse(fromCookie) as StoredUserData;
  } catch {
    /* ignore */
  }
  try {
    if (typeof window !== "undefined") {
      const fromSession = sessionStorage.getItem("userData");
      if (fromSession) return JSON.parse(fromSession) as StoredUserData;
    }
  } catch {
    /* ignore */
  }
  return {};
}

function persistUserData(patch: StoredUserData) {
  try {
    const next = { ...readStoredUserData(), ...patch };
    const serialized = JSON.stringify(next);
    Cookies.set("userData", serialized, {
      expires: 7,
      sameSite: "lax",
      path: "/",
    });
    if (typeof window !== "undefined") {
      sessionStorage.setItem("userData", serialized);
    }
  } catch {
    /* ignore */
  }
}

export default function ProfileForm({ onSave }: ProfileFormProps) {
  const { showToast } = useToast();
  const { realUser, refreshUser } = useUser();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [originalData, setOriginalData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
  });

  useEffect(() => {
    const token = Cookies.get("accessToken");
    let tokenData: JWTPayload = {};

    if (token) {
      try {
        tokenData = jwtDecode<JWTPayload>(token);
      } catch {
        /* ignore */
      }
    }

    const stored = readStoredUserData();

    const firstName = String(
      stored.firstName ||
        realUser?.fullName?.split(" ")[0] ||
        tokenData.firstName ||
        tokenData.given_name ||
        "",
    );

    const nameParts = realUser?.fullName?.split(" ") || [];
    const derivedLastName =
      nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    const lastName = String(
      stored.lastName ||
        derivedLastName ||
        tokenData.lastName ||
        tokenData.family_name ||
        "",
    );

    const email = String(
      realUser?.email ||
        stored.email ||
        tokenData.userEmail ||
        tokenData.email ||
        "",
    );

    const phone = String(
      stored.phone ||
        stored.phoneNumber ||
        tokenData.phone ||
        tokenData.phoneNumber ||
        "",
    );

    setFormData({ firstName, lastName, email, phone });
    setOriginalData({ firstName, lastName, phone });
  }, [realUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (success) setSuccess(false);
    if (error) setError("");
  };

  const hasChanges = () =>
    formData.firstName !== originalData.firstName ||
    formData.lastName !== originalData.lastName ||
    formData.phone !== originalData.phone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!formData.firstName.trim()) {
      setError("First name is required");
      return;
    }
    if (!formData.lastName.trim()) {
      setError("Last name is required");
      return;
    }
    if (!hasChanges()) {
      setError("No changes to save");
      return;
    }

    setLoading(true);

    try {
      const result = await editUser({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        phone: formData.phone,
      });

      if (!result.status) {
        throw new Error(result.message || "Failed to update profile");
      }

      const firstName = formData.firstName.trim();
      const lastName = formData.lastName.trim();
      const fullName = `${firstName} ${lastName}`.trim();

      setOriginalData({
        firstName,
        lastName,
        phone: formData.phone,
      });

      // Keep settings card + any cookie readers in sync with header
      persistUserData({
        firstName,
        lastName,
        fullName,
        phone: formData.phone,
        phoneNumber: formData.phone,
        email: formData.email,
      });

      await refreshUser();

      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: {
            fullName,
            firstName,
            lastName,
            phone: formData.phone,
          },
        }),
      );

      setSuccess(true);
      showToast("Profile updated successfully!", "success");
      setTimeout(() => onSave(), 1500);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to update profile";
      setError(errorMsg);
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2.5 text-[var(--pt-text)] outline-none transition-all focus:ring-2 focus:ring-[var(--pt-accent)] disabled:opacity-60";

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/40">
          <CheckCircle2 className="text-green-600" size={32} />
        </div>
        <h3 className="mb-1 text-lg font-bold text-[var(--pt-text)]">
          Profile Updated!
        </h3>
        <p className="text-sm text-[var(--pt-muted)]">
          Your profile has been updated successfully.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 animate-in fade-in duration-500"
    >
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-[var(--pt-text)]">
            First Name
          </label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            placeholder="e.g. Onyekachi"
            className={inputClass}
            disabled={loading}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-[var(--pt-text)]">
            Last Name
          </label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="e.g. Ngwobia"
            className={inputClass}
            disabled={loading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--pt-text)]">
          Email Address
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          className={`${inputClass} bg-[var(--pt-surface-hover)]`}
          disabled={true}
        />
        <p className="text-xs text-[var(--pt-muted)]">
          Email cannot be changed
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || !hasChanges()}
        className="flex items-center gap-2 rounded-xl bg-[var(--pt-text)] px-8 py-2.5 text-[var(--pt-bg)] shadow-md transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          <Save size={18} />
        )}
        Save Profile
      </button>

      {!hasChanges() && !loading && formData.firstName && (
        <p className="text-center text-xs text-[var(--pt-muted)]">
          No changes to save
        </p>
      )}
    </form>
  );
}