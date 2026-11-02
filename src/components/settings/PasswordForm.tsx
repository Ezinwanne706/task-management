"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { changePassword } from "@/actions/auth/changePassword";
import { useToast } from "@/components/ui/toast";

interface PasswordFormProps {
  onSave: () => void;
}

export default function PasswordForm({ onSave }: PasswordFormProps) {
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const hasMinLength = newPassword.length >= 8;
  const hasUpperCase = /[A-Z]/.test(newPassword);
  const hasLowerCase = /[a-z]/.test(newPassword);
  const hasNumber = /\d/.test(newPassword);
  const isStrong = hasMinLength && hasUpperCase && hasLowerCase && hasNumber;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!currentPassword) {
      setError("Current password is required");
      return;
    }
    if (!newPassword) {
      setError("New password is required");
      return;
    }
    if (!isStrong) {
      setError("Password must meet all requirements below");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match");
      return;
    }
    if (currentPassword === newPassword) {
      setError("New password must be different from current password");
      return;
    }

    setLoading(true);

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
        setTimeout(() => onSave(), 1500);
      } else {
        throw new Error(response.message || "Failed to change password");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to change password";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2.5 pr-10 text-[var(--pt-text)] outline-none transition-all focus:ring-2 focus:ring-[var(--pt-accent)] disabled:opacity-60";

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-in fade-in zoom-in-95 duration-500">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/40">
          <CheckCircle2 className="text-green-600" size={32} />
        </div>
        <h3 className="mb-1 text-lg font-bold text-[var(--pt-text)]">
          Password Updated!
        </h3>
        <p className="text-sm text-[var(--pt-muted)]">
          Your password has been changed successfully.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 animate-in fade-in duration-500"
    >
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--pt-text)]">
          Current Password
        </label>
        <div className="relative">
          <input
            type={showCurrentPass ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            className={inputClass}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowCurrentPass(!showCurrentPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          >
            {showCurrentPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--pt-text)]">
          New Password
        </label>
        <div className="relative">
          <input
            type={showNewPass ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            className={inputClass}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowNewPass(!showNewPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          >
            {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="mt-2 space-y-1 text-xs">
          {[
            { ok: hasMinLength, label: "At least 8 characters" },
            { ok: hasUpperCase, label: "One uppercase letter" },
            { ok: hasLowerCase, label: "One lowercase letter" },
            { ok: hasNumber, label: "One number" },
          ].map((r) => (
            <p
              key={r.label}
              className={`flex items-center gap-1 ${
                r.ok ? "text-green-600" : "text-[var(--pt-muted)]"
              }`}
            >
              <span
                className={`inline-block h-1.5 w-1.5 rounded-full ${
                  r.ok ? "bg-green-600" : "bg-[var(--pt-muted)]"
                }`}
              />
              {r.label}
            </p>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-[var(--pt-text)]">
          Confirm New Password
        </label>
        <div className="relative">
          <input
            type={showConfirmPass ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className={`${inputClass} ${
              confirmPassword && newPassword !== confirmPassword
                ? "border-red-500"
                : ""
            }`}
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPass(!showConfirmPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          >
            {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {confirmPassword && newPassword !== confirmPassword && (
          <p className="text-xs text-red-500">Passwords do not match</p>
        )}
      </div>

      <button
        type="submit"
        disabled={
          loading ||
          !currentPassword ||
          !newPassword ||
          !confirmPassword ||
          newPassword !== confirmPassword ||
          !isStrong
        }
        className="flex items-center gap-2 rounded-xl bg-[var(--pt-text)] px-8 py-2.5 text-[var(--pt-bg)] shadow-md transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          <ShieldCheck size={18} />
        )}
        Update Password
      </button>
    </form>
  );
}