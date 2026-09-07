// components/auth/SignupStaffForm.tsx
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
  ArrowLeft,
} from "lucide-react";
import { signupStaff } from "@/actions/auth/signupStaff";
import { sendEmailVerification } from "@/actions/auth/sendEmailVerification";
import { useToast } from "@/components/ui/toast";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export default function SignupStaffForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [invitationCode, setInvitationCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const codeParam = searchParams.get("code");
    if (codeParam) {
      setInvitationCode(codeParam);
    } else {
      setError(
        "No invitation code found. Please use the link from your email.",
      );
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!invitationCode) {
      setError(
        "Invitation code is missing. Please use the link from your email.",
      );
      return;
    }

    if (!password) {
      setError("Password is required");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      setError(
        "Password must be at least 8 characters with uppercase, lowercase, number, and special character",
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await signupStaff(
        invitationCode,
        password,
        confirmPassword,
      );

      if (response.status && response.data?.email) {
        const userEmail = response.data.email;
        await sendEmailVerification(userEmail);

        setSuccess(true);
        showToast("Account created! Please verify your email.", "success");

        setTimeout(() => {
          router.push(
            `/verify-email?email=${encodeURIComponent(userEmail)}&type=staff`,
          );
        }, 2000);
      } else if (response.status && response.data && !response.data.email) {
        setSuccess(true);
        showToast(
          "Account created! Please check your email for verification.",
          "success",
        );
        setTimeout(() => {
          router.push("/login?verified=check-email");
        }, 2000);
      } else {
        throw new Error(response.message || "Signup failed");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Signup failed";
      setError(message);
      showToast(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-6">
        <div className="flex w-full max-w-[440px] animate-in fade-in zoom-in-95 flex-col items-center text-center duration-500">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 p-4">
            <CheckCircle2 className="text-green-600" size={40} />
          </div>

          <h1 className="mb-3 text-[32px] font-black text-gray-900">
            Account Created!
          </h1>

          <p className="mb-4 font-medium text-gray-500">
            Please check your email for verification code.
          </p>
          <p className="mb-8 text-sm text-gray-400">
            Redirecting to verification page...
          </p>

          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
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

        <div className="mb-8 text-center">
          <h1 className="mb-3 text-[32px] font-black leading-tight tracking-tight text-gray-900">
            Complete Your Signup
          </h1>
          <p className="font-medium text-gray-500">
            Create a password to activate your account
          </p>
        </div>

        {invitationCode && (
          <div className="mb-6 w-full rounded-xl border border-green-100 bg-green-50 p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-green-100 p-2">
                <svg
                  className="h-5 w-5 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-green-800">
                  Invitation Verified
                </p>
                <p className="mt-1 text-xs text-green-600">
                  Your invitation has been verified. Please set your password to
                  continue.
                </p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 flex w-full items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-gray-900">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 pr-12 outline-none transition-all focus:border-gray-400 focus:bg-white"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <p className="text-xs text-gray-400">
              Minimum 8 characters with uppercase, lowercase, number, and
              special character
            </p>
          </div>

          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-gray-900">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 pr-12 outline-none transition-all focus:border-gray-400 focus:bg-white"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} />
                ) : (
                  <Eye size={20} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || !invitationCode}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1e1e1e] py-4 font-bold text-white transition-all hover:bg-black disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              "Activate Account"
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