/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
} from "lucide-react";
import { resetPassword } from "@/actions/auth/resetPassword";
import { forgotPassword } from "@/actions/auth/forgotPassword";
import { useToast } from "@/components/ui/toast";

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) setEmail(decodeURIComponent(emailParam));
  }, [searchParams]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => setResendTimer((p) => p - 1), 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const inputClass =
    "w-full rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4 text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)] focus:bg-[var(--pt-surface)] disabled:opacity-60";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      setError("Please enter a valid 6-digit verification code");
      return;
    }
    if (!newPassword) {
      setError("Please enter a new password");
      return;
    }
    if (!confirmPassword) {
      setError("Please confirm your password");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      setError(
        "Password must be at least 8 characters with uppercase, lowercase, and numbers",
      );
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await resetPassword(
        email,
        newPassword,
        confirmPassword,
        otp,
      );
      if (response.status) {
        setSuccess(true);
        showToast(response.message || "Password reset successful!", "success");
        setTimeout(() => router.push("/login?reset=success"), 1800);
      } else {
        throw new Error(response.message || "Password reset failed");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to reset password";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email || resendTimer > 0) return;
    setIsResending(true);
    setError("");
    try {
      const response = await forgotPassword(email);
      if (response.status) {
        setResendTimer(60);
        showToast("New verification code sent!", "success");
      } else {
        throw new Error(response.message || "Failed to resend code");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend code";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsResending(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6">
        <div className="flex w-full max-w-110 flex-col items-center text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 p-4 dark:bg-green-950/40">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          <h1 className="mb-3 text-[32px] font-black text-[var(--pt-text)]">
            Password Reset!
          </h1>
          <p className="mb-8 font-medium text-[var(--pt-muted)]">
            Your password has been successfully reset.
          </p>
          <Link
            href="/login"
            className="w-full rounded-2xl bg-[var(--pt-text)] py-4 text-center font-bold text-[var(--pt-bg)] transition-all hover:opacity-90"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6">
      <div className="flex w-full max-w-110 flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="mb-8 rounded-xl bg-[var(--pt-text)] p-3 shadow-lg">
          <Image
            src="/Protrack.svg"
            alt="ProTrack Logo"
            width={32}
            height={32}
            priority
          />
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-3 text-[32px] font-black leading-tight tracking-tight text-[var(--pt-text)]">
            Reset Password
          </h1>
          <p className="font-medium tracking-tight text-[var(--pt-muted)]">
            Enter the verification code sent to your email
          </p>
        </div>

        <div className="mb-6 w-full rounded-xl border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-[var(--pt-surface)] p-2">
              <KeyRound size={20} className="text-[var(--pt-accent)]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--pt-text)]">
                Check your email
              </p>
              <p className="mt-1 text-xs text-[var(--pt-muted)]">
                We&apos;ve sent a 6-digit verification code to your email.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex w-full items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              readOnly
              className="w-full cursor-not-allowed rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4 text-[var(--pt-muted)]"
            />
          </div>

          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
              Verification Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter 6-digit code"
              className={`${inputClass} text-center font-mono text-2xl tracking-widest`}
              required
              maxLength={6}
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create new password"
                className={`${inputClass} pr-12`}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className={`${inputClass} pr-12`}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] shadow-xl transition-all hover:opacity-90 disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Resetting Password...
              </>
            ) : (
              "Reset Password"
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resendTimer > 0 || isResending || !email}
            className="text-sm font-medium text-[var(--pt-accent)] transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:text-[var(--pt-muted)]"
          >
            {isResending
              ? "Sending new code..."
              : resendTimer > 0
                ? `Resend code in ${resendTimer}s`
                : "Resend verification code"}
          </button>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/login"
            className="group flex items-center gap-2 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-1"
            />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
