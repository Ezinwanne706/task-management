"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { signupStaff } from "@/actions/auth/signupStaff";
import { sendEmailVerification } from "@/actions/auth/sendEmailVerification";

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const invitationCodeFromUrl = searchParams.get("code") || "";

  const [invitationCode, setInvitationCode] = useState(invitationCodeFromUrl);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [generalError, setGeneralError] = useState("");

  useEffect(() => {
    if (invitationCodeFromUrl) {
      setInvitationCode(invitationCodeFromUrl);
    }
  }, [invitationCodeFromUrl]);

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(false);
    setGeneralError("");

    if (!invitationCode.trim()) {
      setGeneralError("Invitation code is required");
      return;
    }

    if (password !== confirmPassword) {
      setPasswordError(true);
      showToast("Passwords do not match", "error");
      return;
    }

    if (!PASSWORD_REGEX.test(password)) {
      showToast(
        "Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character",
        "error",
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await signupStaff(
        invitationCode.trim(),
        password,
        confirmPassword,
      );

      if (response.status) {
        const userEmail = response.data?.email || response.message;

        if (userEmail && String(userEmail).includes("@")) {
          const otpResponse = await sendEmailVerification(String(userEmail));

          if (otpResponse.status) {
            router.push(
              `/verify-email?email=${encodeURIComponent(String(userEmail))}&code=${encodeURIComponent(invitationCode)}`,
            );
          } else {
            throw new Error(
              otpResponse.message || "Failed to send verification code",
            );
          }
        } else {
          throw new Error("Could not extract email from response");
        }
      } else {
        setGeneralError(response.message || "Signup failed");
        showToast(response.message || "Signup failed", "error");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create account";
      setGeneralError(message);
      showToast(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-white p-6">
      <div className="flex w-full max-w-110 flex-col items-center">
        <div className="mb-8">
          <Image
            src="/Protrack.svg"
            alt="ProTrack Logo"
            width={50}
            height={50}
            priority
          />
        </div>

        <div className="w-full animate-in fade-in zoom-in-95 duration-500">
          <div className="mb-8 text-center">
            <h1 className="mb-3 text-[32px] font-black leading-tight tracking-tight text-gray-900">
              Complete Your Setup
            </h1>
            <p className="font-medium text-gray-500">
              You&apos;ve been invited! Please set your password to continue.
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
                    Your invitation has been verified. Please set your password
                    to continue.
                  </p>
                </div>
              </div>
            </div>
          )}

          {generalError && (
            <div className="mb-4 flex w-full items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
              <AlertCircle size={16} className="mt-0.5" />
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSignUpSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="ml-1 text-sm font-bold text-gray-900">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                  className="w-full rounded-2xl border border-gray-200 bg-white p-4 pr-12 font-medium text-gray-800 outline-none transition-all focus:ring-4 focus:ring-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <p className="text-xs text-gray-400">
                Minimum 8 characters with uppercase, lowercase, number, and
                special character
              </p>
            </div>

            <div className="space-y-2">
              <label className="ml-1 text-sm font-bold text-gray-900">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                  className={`w-full rounded-2xl border bg-white p-4 pr-12 font-medium text-gray-800 outline-none transition-all focus:ring-4 ${
                    passwordError
                      ? "border-red-500 focus:ring-red-50"
                      : "border-gray-200 focus:ring-gray-50"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {passwordError && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-red-600">
                <AlertCircle size={16} />
                <p className="text-xs font-bold">Passwords do not match.</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl bg-[#1e1e1e] py-4 font-bold text-white shadow-xl transition-all hover:bg-black disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="mx-auto animate-spin" size={20} />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-blue-600 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}