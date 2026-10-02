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
      // Must match verifyEmail({ email, token })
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

  if (step === "success") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-6 text-center">
        <div>
          <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green-500" />
          <h1 className="mb-2 text-2xl font-black">Setup Complete!</h1>
          <p className="text-gray-500">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white p-6">
        <div className="w-full max-w-110 text-center">
          <h1 className="mb-4 text-2xl font-black">Verify Email</h1>
          <p className="mb-6 text-sm text-gray-500">
            Enter code sent to <b className="text-black">{email}</b>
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
                className="h-14 w-12 rounded-xl border-2 text-center text-xl font-bold outline-none transition-all focus:border-black"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={isLoading || otp.join("").length < 6}
            className="mb-6 w-full rounded-2xl bg-black py-4 font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="mx-auto animate-spin" size={24} />
            ) : (
              "Verify Code"
            )}
          </button>
          <div className="text-sm font-medium">
            {timer > 0 ? (
              <p className="text-gray-400">
                Resend code in{" "}
                <span className="font-bold text-black">{timer}s</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                className="font-bold text-black underline underline-offset-4 hover:text-gray-700"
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-white p-6">
      <Image
        src="/Protrack.svg"
        alt="ProTrack Logo"
        width={40}
        height={40}
        priority
        className="mb-6"
      />
      <form onSubmit={handleSignUpSubmit} className="w-full max-w-110">
        <h1 className="mb-2 text-center text-2xl font-black">
          Complete Your Setup
        </h1>
        <p className="mb-8 text-center text-sm font-medium text-gray-500">
          Set your password to activate your account
        </p>

        {generalError && (
          <div className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4 text-xs font-bold text-red-600">
            {generalError}
          </div>
        )}

        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-400">
              Invitation Code
            </label>
            <input
              type="text"
              required
              value={invitationCode}
              onChange={(e) => setInvitationCode(e.target.value)}
              placeholder="Enter invitation code"
              className="w-full rounded-2xl border-2 border-gray-100 p-4 font-medium outline-none transition-all focus:border-black"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-400">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border-2 border-gray-100 p-4 pr-12 font-medium outline-none transition-all focus:border-black"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-400">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-2xl border-2 border-gray-100 p-4 pr-12 font-medium outline-none transition-all focus:border-black"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-8 w-full rounded-2xl bg-black py-4 font-bold text-white shadow-lg shadow-black/5 transition-all hover:opacity-90 disabled:opacity-50"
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
