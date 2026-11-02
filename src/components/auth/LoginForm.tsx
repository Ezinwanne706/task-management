/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { loginUser } from "@/actions/auth/login";
import { useToast } from "@/components/ui/toast";
import ThemeToggle from "@/components/theme/ThemeToggle";

export default function LoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  const isFormValid = useMemo(() => {
    const emailValid = email.trim().length > 0 && email.includes("@");
    const passwordValid =
      hasMinLength && hasUpperCase && hasLowerCase && hasNumber;
    return emailValid && passwordValid;
  }, [email, hasMinLength, hasUpperCase, hasLowerCase, hasNumber]);

  useEffect(() => {
    const verified = searchParams?.get("verified");
    if (verified === "true") {
      showToast("Email verified! Please login.", "success");
    }

    const accountCreated = searchParams?.get("account");
    if (accountCreated === "created") {
      showToast("Account created! Please verify your email first.", "info");
    }

    const tempEmail =
      typeof window !== "undefined"
        ? sessionStorage.getItem("tempEmail") ||
          localStorage.getItem("tempEmail")
        : null;
    if (tempEmail) {
      setEmail(tempEmail);
      sessionStorage.removeItem("tempEmail");
      localStorage.removeItem("tempEmail");
    }

    const setup = searchParams?.get("setup");
    if (setup === "complete") {
      showToast("Setup complete. Please sign in.", "success");
    }
    const emailQ = searchParams?.get("email");
    if (emailQ) {
      try {
        setEmail(decodeURIComponent(emailQ));
      } catch {
        setEmail(emailQ);
      }
    }
  }, [searchParams, showToast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await loginUser({ email, password });
      showToast(
        response.message || "You have successfully logged in.",
        "success",
      );
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setError(message);
      showToast(message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-transparent bg-[var(--pt-surface-hover)] p-4 font-medium text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-border)] focus:bg-[var(--pt-surface)] focus:ring-4 focus:ring-[var(--pt-accent-soft)]";

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6 animate-in fade-in duration-700">
      {/* Theme toggle – top right */}
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="flex w-full max-w-110 flex-col items-center">
        <div className="mb-8 rounded-xl bg-[var(--pt-text)] p-3 shadow-lg">
          <div className="flex h-10 w-10 items-center justify-center">
            <Image
              src="/Protrack.svg"
              alt="ProTrack Logo"
              width={32}
              height={32}
              priority
            />
          </div>
        </div>

        <div className="mb-10 w-full text-center">
          <h1 className="mb-3 text-[32px] font-black leading-tight tracking-tight text-[var(--pt-text)]">
            Welcome Back to ProTrack!
          </h1>
          <p className="font-medium tracking-tight text-[var(--pt-muted)]">
            Please enter your details to sign in.
          </p>
        </div>

        {error && (
          <div className="mb-4 flex w-full items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="w-full space-y-6">
          <div className="space-y-2">
            <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
              Email
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div className="space-y-2">
            <div className="ml-1 flex items-center justify-between">
              <label className="text-sm font-bold text-[var(--pt-text)]">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-bold text-[var(--pt-accent)] hover:opacity-90"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-12`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {password.length > 0 && (
              <div className="ml-1 mt-3 space-y-1 text-xs">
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
            )}
          </div>

          <button
            type="submit"
            disabled={!isFormValid || isLoading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] shadow-xl transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
