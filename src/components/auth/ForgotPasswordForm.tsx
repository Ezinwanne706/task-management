"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, ArrowLeft, Mail, CheckCircle2, AlertCircle } from "lucide-react";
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
      <div className="flex min-h-screen items-center justify-center bg-white p-6">
        <div className="flex w-full max-w-[440px] flex-col items-center text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 p-4">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>
          <h1 className="mb-3 text-2xl font-bold text-gray-900">
            Check Your Email
          </h1>
          <p className="mb-6 text-gray-500">We&apos;ve sent a 6-digit code to</p>
          <p className="mb-8 break-all rounded-2xl bg-gray-50 px-6 py-3 font-semibold text-gray-900">
            {email}
          </p>
          <p className="text-sm text-gray-500">
            Redirecting to reset password page...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6">
      <div className="flex w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-4 flex-col items-center duration-700">
        <div className="mb-8 rounded-xl bg-gray-900 p-3 shadow-lg">
          <Image
            src="/Protrack.svg"
            alt="ProTrack Logo"
            width={32}
            height={32}
            priority
          />
        </div>

        <div className="mb-10 text-center">
          <h1 className="mb-3 text-[32px] font-black leading-tight tracking-tight text-gray-900">
            Forgot password?
          </h1>
          <p className="font-medium tracking-tight text-gray-500">
            Enter your email and we&apos;ll send you a verification code
          </p>
        </div>

        {error && (
          <div className="mb-4 flex w-full items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-gray-900">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 pl-12 outline-none transition-all focus:border-gray-400 focus:bg-white focus:ring-4 focus:ring-gray-100"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1e1e1e] py-4 font-bold text-white shadow-xl shadow-gray-200 transition-all hover:bg-black disabled:opacity-70"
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
          className="group mt-8 flex items-center gap-2 text-sm font-bold text-gray-500 transition-colors hover:text-gray-900"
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