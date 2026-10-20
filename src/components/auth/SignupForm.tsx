/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { signupStaff } from "@/actions/auth/signupStaff";
import { verifyEmail } from "@/actions/auth/verifyEmail";
import { sendEmailVerification } from "@/actions/auth/sendEmailVerification";
import Image from "next/image";
import ThemeToggle from "@/components/theme/ThemeToggle";

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<"signup" | "otp" | "success">("signup");
  const [invitationCode, setInvitationCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [otpError, setOtpError] = useState("");

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const code = searchParams.get("code");
    if (code) setInvitationCode(code.trim().toUpperCase());
  }, [searchParams]);

  useEffect(() => {
    if (step !== "otp" || timer <= 0) return;
    const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    if (!invitationCode.trim()) {
      setGeneralError("Invitation code is required.");
      return;
    }
    if (password !== confirmPassword) {
      setGeneralError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setGeneralError("");

    try {
      const response = await signupStaff(
        invitationCode.trim(),
        password,
        confirmPassword,
      );

      if (response.status) {
        const userEmail = response.data?.email;
        if (userEmail) {
          setEmail(userEmail);
          setStep("otp");
          setTimer(60);
          setOtp(["", "", "", "", "", ""]);
        } else {
          setGeneralError(
            "Account created, but we couldn't detect your email. Please contact support.",
          );
        }
      } else {
        setGeneralError(
          response.message || "Invitation is invalid or has expired.",
        );
      }
    } catch {
      setGeneralError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (isLoading || !email) {
      setOtpError("Email session lost. Please refresh and try again.");
      return;
    }

    const token = otp.join("");
    if (token.length !== 6) {
      setOtpError("Please enter the full 6-digit code.");
      return;
    }

    setIsLoading(true);
    setOtpError("");

    try {
      const response = await verifyEmail({ email, token });

      if (response.status) {
        setStep("success");
        setTimeout(() => router.push("/login"), 3000);
      } else {
        setOtpError(response.message || "Invalid code");
      }
    } catch {
      setOtpError("Verification failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0 || !email) return;
    setOtpError("");

    try {
      const res = await sendEmailVerification(email);
      if (res.status) {
        setTimer(60);
        setOtp(["", "", "", "", "", ""]);
      } else {
        setOtpError(res.message || "Failed to resend code");
      }
    } catch {
      setOtpError("Error resending code");
    }
  };

  const fieldClass =
    "w-full rounded-2xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 font-medium text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)]";

  if (step === "success") {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6 text-center">
        <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>
        <div>
          <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green-500" />
          <h1 className="mb-2 text-2xl font-black text-[var(--pt-text)]">
            Setup Complete!
          </h1>
          <p className="text-[var(--pt-muted)]">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6">
        <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-110 text-center">
          <h1 className="mb-4 text-2xl font-black text-[var(--pt-text)]">
            Verify Email
          </h1>
          <p className="mb-6 text-sm text-[var(--pt-muted)]">
            Enter code sent to <b className="text-[var(--pt-text)]">{email}</b>
          </p>
          {otpError && (
            <p className="mb-4 text-xs font-bold text-red-500">{otpError}</p>
          )}
          <div className="mb-8 flex justify-center gap-2">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (!val && e.target.value !== "") return;
                  const newOtp = [...otp];
                  newOtp[i] = val.slice(-1);
                  setOtp(newOtp);
                  if (val && i < 5) inputRefs.current[i + 1]?.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !otp[i] && i > 0) {
                    inputRefs.current[i - 1]?.focus();
                  }
                }}
                className="h-14 w-12 rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] text-center text-xl font-bold text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)]"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={isLoading || otp.join("").length < 6}
            className="mb-6 w-full rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="mx-auto animate-spin" size={24} />
            ) : (
              "Verify Code"
            )}
          </button>
          <div className="text-sm font-medium">
            {timer > 0 ? (
              <p className="text-[var(--pt-muted)]">
                Resend code in{" "}
                <span className="font-bold text-[var(--pt-text)]">
                  {timer}s
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                className="font-bold text-[var(--pt-text)] underline underline-offset-4 hover:opacity-80"
              >
                Click here to resend
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--pt-bg)] p-6">
      {/* Theme toggle */}
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <Image
        src="/Protrack.svg"
        alt="ProTrack Logo"
        width={40}
        height={40}
        priority
        className="mb-6"
      />
      <form onSubmit={handleSignUpSubmit} className="w-full max-w-110">
        <h1 className="mb-2 text-center text-2xl font-black text-[var(--pt-text)]">
          Complete Your Setup
        </h1>
        <p className="mb-8 text-center text-sm font-medium text-[var(--pt-muted)]">
          Set your password to activate your account
        </p>

        {generalError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
            {generalError}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              Invitation Code
            </label>
            <input
              type="text"
              required
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value)}
              placeholder="Enter invitation code"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${fieldClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={`${fieldClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-8 w-full rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] shadow-lg transition-all hover:opacity-90 disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="mx-auto animate-spin" size={24} />
          ) : (
            "Create Account"
          )}
        </button>
      </form>
    </div>
  );
}
