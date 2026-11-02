"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { changePassword } from "@/actions/auth/changePassword";
import { useToast } from "@/components/ui/toast";
import Cookies from "js-cookie";

interface ChangePasswordFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function ChangePasswordForm({
  onSuccess,
  onCancel,
}: ChangePasswordFormProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await changePassword(
        currentPassword,
        newPassword,
        confirmPassword,
      );

      if (response.status) {
        setSuccess(true);
        showToast(
          response.message || "Password changed successfully!",
          "success",
        );
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        if (onSuccess) {
          setTimeout(() => onSuccess(), 1500);
        } else {
          setTimeout(() => router.push("/dashboard"), 2000);
        }
      } else {
        throw new Error(response.message || "Failed to change password");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to change password";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("organisationId");
    Cookies.remove("organizationId");
    if (typeof window !== "undefined") {
      sessionStorage.clear();
    }
    router.push("/login");
  };

  const inputClass =
    "w-full rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4 pr-12 text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)] focus:bg-[var(--pt-surface)] disabled:opacity-60";

  if (success) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 p-4 dark:bg-green-950/40">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          <h2 className="mb-2 text-2xl font-black text-[var(--pt-text)]">
            Password Changed!
          </h2>
          <p className="mb-6 text-[var(--pt-muted)]">
            Your password has been updated successfully.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="rounded-xl bg-[var(--pt-text)] px-6 py-3 font-bold text-[var(--pt-bg)] transition-all hover:opacity-90"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-2xl font-black text-[var(--pt-text)]">
          Change Password
        </h1>
        <p className="text-[var(--pt-muted)]">Update your account password</p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 animate-in fade-in dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
            Current Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showCurrentPass ? "text" : "password"}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className={inputClass}
              required
              disabled={isLoading}
              suppressHydrationWarning
            />
            <button
              type="button"
              onClick={() => setShowCurrentPass(!showCurrentPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
            >
              {showCurrentPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
            New Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showNewPass ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              className={inputClass}
              required
              disabled={isLoading}
              suppressHydrationWarning
            />
            <button
              type="button"
              onClick={() => setShowNewPass(!showNewPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
            >
              {showNewPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <div className="mt-2 space-y-1 text-xs">
            {[
              { ok: newPassword.length >= 8, label: "At least 8 characters" },
              { ok: /[A-Z]/.test(newPassword), label: "One uppercase letter" },
              { ok: /[a-z]/.test(newPassword), label: "One lowercase letter" },
              { ok: /\d/.test(newPassword), label: "One number" },
            ].map((r) => (
              <p
                key={r.label}
                className={`flex items-center gap-1 ${
                  r.ok ? "text-green-600" : "text-[var(--pt-muted)]"
                }`}
              >
                <span
                  className={`inline-block h-1 w-1 rounded-full ${
                    r.ok ? "bg-green-600" : "bg-[var(--pt-muted)]"
                  }`}
                />
                {r.label}
              </p>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
            Confirm New Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPass ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className={`${inputClass} ${
                confirmPassword && newPassword !== confirmPassword
                  ? "border-red-500 focus:border-red-500"
                  : ""
              }`}
              required
              disabled={isLoading}
              suppressHydrationWarning
            />
            <button
              type="button"
              onClick={() => setShowConfirmPass(!showConfirmPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
            >
              {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {confirmPassword && newPassword !== confirmPassword && (
            <p className="ml-1 text-xs text-red-500">Passwords do not match</p>
          )}
        </div>

        <div className="flex gap-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-2xl bg-[var(--pt-surface-hover)] py-4 font-bold text-[var(--pt-text)] transition-all hover:opacity-90"
              disabled={isLoading}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={
              isLoading ||
              !currentPassword ||
              !newPassword ||
              !confirmPassword ||
              newPassword !== confirmPassword
            }
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${
              !onCancel ? "w-full" : ""
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Changing...
              </>
            ) : (
              "Change Password"
            )}
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm text-[var(--pt-muted)] transition-colors hover:text-red-600"
          >
            Need to logout? Click here
          </button>
        </div>
      </form>
    </div>
  );
}