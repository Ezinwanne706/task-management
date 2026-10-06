"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Loader2,
  ArrowLeft,
  Mail,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { forgotPassword } from "@/actions/auth/forgotPassword";
import { useToast } from "@/components/ui/toast";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      setError("Email is required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await forgotPassword(email);

      if (response.status) {
        setSuccess(true);
        showToast("Verification code sent!", "success");
        setTimeout(() => {
          router.push(`/reset-password?email=${encodeURIComponent(email)}`);
        }, 1800);
      } else {
        throw new Error(
          response.message || "Failed to send reset instructions",
        );
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to send reset instructions";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6">
        <div className="flex w-full max-w-[440px] flex-col items-center text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 p-4 dark:bg-green-950/40">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          <h1 className="mb-3 text-2xl font-bold text-[var(--pt-text)]">
            Check Your Email
          </h1>
          <p className="mb-6 text-[var(--pt-muted)]">
            We&apos;ve sent a 6-digit code to
          </p>
          <p className="mb-8 break-all rounded-2xl bg-[var(--pt-surface-hover)] px-6 py-3 font-semibold text-[var(--pt-text)]">
            {email}
          </p>
          <p className="text-sm text-[var(--pt-muted)]">
            Redirecting to reset password page...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6">
      <div className="flex w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-4 flex-col items-center duration-700">
        <div className="mb-8 rounded-xl bg-[var(--pt-text)] p-3 shadow-lg">
          <Image
            src="/Protrack.svg"
            alt="ProTrack Logo"
            width={32}
            height={32}
            priority
          />
        </div>

        <div className="mb-10 text-center">
          <h1 className="mb-3 text-[32px] font-black leading-tight tracking-tight text-[var(--pt-text)]">
            Forgot password?
          </h1>
          <p className="font-medium tracking-tight text-[var(--pt-muted)]">
            Enter your email and we&apos;ll send you a verification code
          </p>
        </div>

        {error && (
          <div className="mb-4 flex w-full items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)]"
                size={20}
              />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4 pl-12 text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)] focus:bg-[var(--pt-surface)] focus:ring-4 focus:ring-[var(--pt-accent-soft)]"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] shadow-xl transition-all hover:opacity-90 disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Sending Code...
              </>
            ) : (
              "Send Verification Code"
            )}
          </button>
        </form>

        <Link
          href="/login"
          className="group mt-8 flex items-center gap-2 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
        >
          <ArrowLeft
            size={16}
            className="transition-transform group-hover:-translate-x-1"
          />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}