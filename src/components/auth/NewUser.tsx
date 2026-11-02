/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import ThemeToggle from "@/components/theme/ThemeToggle";

type SetupStep = "signup" | "verify";

export default function NewUser() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [step, setStep] = useState<SetupStep>("signup");

  const [email, setEmail] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const [passwordError, setPasswordError] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpError, setOtpError] = useState("");

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(decodeURIComponent(emailParam));
    }
  }, [searchParams]);

  useEffect(() => {
    if (step === "verify" && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(false);

    if (password !== confirmPassword) {
      setPasswordError(true);
      showToast("Passwords do not match", "error");
      return;
    }

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    if (!passwordRegex.test(password)) {
      showToast(
        "Password must contain at least 8 characters, one uppercase, one lowercase, and one number",
        "error",
      );
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep("verify");
      setCountdown(60);
      showToast("Verification code sent to your email!", "success");
    }, 1500);
  };

  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setOtpError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendCode = () => {
    if (countdown > 0) return;
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setCountdown(60);
      setOtp(["", "", "", "", "", ""]);
      showToast("New code sent!", "success");
    }, 1000);
  };

  const handleVerifyRegistration = () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setOtpError("Please enter a valid 6-digit code");
      return;
    }

    setIsLoading(true);
    setOtpError("");

    setTimeout(() => {
      setIsLoading(false);
      showToast("Account verified successfully!", "success");
      router.push("/login");
    }, 2000);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6 text-[var(--pt-text)]">
      {/* Theme toggle – top right */}
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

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

        {step === "signup" && (
          <div className="w-full duration-500 animate-in fade-in zoom-in-95">
            <div className="mb-8 text-center">
              <h1 className="mb-3 text-[32px] leading-tight font-black tracking-tight text-[var(--pt-text)]">
                Sign Up
              </h1>
            </div>

            <form onSubmit={handleSignUpSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Invitation Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={invitationCode}
                  onChange={(e) => setInvitationCode(e.target.value)}
                  placeholder="Enter code"
                  required
                  className="w-full rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 font-medium text-[var(--pt-text)] transition-all outline-none placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-4 focus:ring-[var(--pt-accent-soft)]"
                />
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    required
                    className="w-full rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 pr-12 font-medium text-[var(--pt-text)] transition-all outline-none placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-4 focus:ring-[var(--pt-accent-soft)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-[var(--pt-muted)] transition hover:text-[var(--pt-text)]"
                  >
                    {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    required
                    className={`w-full rounded-2xl border bg-[var(--pt-surface)] p-4 pr-12 font-medium text-[var(--pt-text)] transition-all outline-none placeholder:text-[var(--pt-muted)] focus:ring-4 ${
                      passwordError
                        ? "border-red-500 focus:border-red-500 focus:ring-red-50 dark:focus:ring-red-950/30"
                        : "border-[var(--pt-border)] focus:border-[var(--pt-accent)] focus:ring-[var(--pt-accent-soft)]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-[var(--pt-muted)] transition hover:text-[var(--pt-text)]"
                  >
                    {showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-red-600 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                  <AlertCircle size={16} />
                  <p className="text-xs font-bold">Passwords do not match.</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-2xl bg-[var(--pt-accent)] py-4 font-bold text-white shadow-xl transition-all hover:opacity-90 disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="mx-auto animate-spin" size={20} />
                ) : (
                  "Sign Up"
                )}
              </button>
            </form>
          </div>
        )}

        {step === "verify" && (
          <div className="w-full text-center duration-500 animate-in fade-in slide-in-from-right-4">
            <h1 className="mb-3 text-[32px] leading-tight font-black tracking-tight text-[var(--pt-text)]">
              Verify Email
            </h1>
            <p className="mb-8 font-medium tracking-tight text-[var(--pt-muted)]">
              We've sent a code to{" "}
              <span className="font-bold text-[var(--pt-text)]">
                {email || "your email"}
              </span>
            </p>

            {otpError && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                <AlertCircle size={16} />
                <span>{otpError}</span>
              </div>
            )}

            <div className="mb-8 flex justify-center gap-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  ref={(el) => {
                    inputRefs.current[i] = el;
                  }}
                  onChange={(e) => handleOtpChange(e.target.value, i)}
                  onKeyDown={(e) => handleOtpKeyDown(e, i)}
                  className={`h-14 w-14 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none ${
                    digit !== ""
                      ? "border-[var(--pt-accent)] bg-[var(--pt-surface-hover)] text-[var(--pt-text)]"
                      : "border-[var(--pt-border)] bg-[var(--pt-surface)] text-[var(--pt-text)] focus:border-[var(--pt-accent)]"
                  } ${
                    otpError
                      ? "border-red-500 bg-red-50 dark:bg-red-950/30"
                      : ""
                  }`}
                  disabled={isLoading}
                />
              ))}
            </div>

            <div className="mb-8">
              <p className="text-sm font-bold text-[var(--pt-muted)]">
                Didn't receive the email?{" "}
                {countdown > 0 ? (
                  <span className="text-[var(--pt-muted)] opacity-70">
                    Resend in {countdown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="font-bold text-[var(--pt-accent)] hover:underline"
                  >
                    Click here to resend
                  </button>
                )}
              </p>
            </div>

            <button
              onClick={handleVerifyRegistration}
              disabled={isLoading || otp.some((v) => v === "")}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-accent)] py-4 font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} /> Verifying...
                </>
              ) : (
                "Complete Verification"
              )}
            </button>

            <div className="mt-8 text-center">
              <p className="text-sm text-[var(--pt-muted)]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-[var(--pt-accent)] hover:underline"
                >
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
