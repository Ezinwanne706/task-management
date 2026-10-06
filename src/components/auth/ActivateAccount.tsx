"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Building2,
} from "lucide-react";
import Cookies from "js-cookie";
import { useToast } from "@/components/ui/toast";
import { verifyEmail } from "@/actions/auth/verifyEmail";
import { onboardingChangePassword } from "@/actions/auth/onboardingChangePassword";
import { signupOrganization } from "@/actions/auth/organisationSignUp";
import { loginUser } from "@/actions/auth/login";

type Step = "account" | "organisation" | "done";

/** Decode query values the same way as reset-password (e.g. isaac%40gmail.com → isaac@gmail.com) */
function fromQuery(raw: string | null): string {
  if (!raw) return "";
  try {
    return decodeURIComponent(raw.replace(/\+/g, " ")).trim();
  } catch {
    return raw.trim();
  }
}

function persistTokensIfPresent(
  data?: {
    accessToken?: string;
    refreshToken?: string;
  } | null,
) {
  if (!data) return;
  if (data.accessToken) {
    Cookies.set("accessToken", data.accessToken, {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: 1,
    });
  }
  if (data.refreshToken) {
    Cookies.set("refreshToken", data.refreshToken, {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: 30,
    });
  }
}

export default function ActivateAccount() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const emailFromUrl = useMemo(() => {
    return fromQuery(searchParams.get("email")).toLowerCase();
  }, [searchParams]);

  const tokenFromUrl = useMemo(() => {
    return (
      fromQuery(searchParams.get("token")) ||
      fromQuery(searchParams.get("code")) ||
      fromQuery(searchParams.get("otp"))
    );
  }, [searchParams]);

  const [step, setStep] = useState<Step>("account");

  const [email, setEmail] = useState(emailFromUrl);
  const [otp, setOtp] = useState(tokenFromUrl);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [emailVerified, setEmailVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [adminLastName, setAdminLastName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [orgLoading, setOrgLoading] = useState(false);
  const [orgError, setOrgError] = useState("");

  useEffect(() => {
    if (emailFromUrl) {
      setEmail(emailFromUrl);
      setContactEmail(emailFromUrl);
    }
    if (tokenFromUrl) {
      setOtp(tokenFromUrl);
    }
  }, [emailFromUrl, tokenFromUrl]);

  useEffect(() => {
    if (!emailFromUrl || !tokenFromUrl || emailVerified) return;

    let cancelled = false;

    (async () => {
      setIsVerifying(true);
      setError("");

      const result = await verifyEmail({
        email: emailFromUrl,
        token: tokenFromUrl,
      });

      if (cancelled) return;
      setIsVerifying(false);

      if (!result.status) {
        setError(result.message || "Email verification failed");
        return;
      }

      persistTokensIfPresent(result.data);
      setEmailVerified(true);
      setContactEmail(emailFromUrl);
      showToast(result.message || "Email verified", "success");
    })();

    return () => {
      cancelled = true;
    };
  }, [emailFromUrl, tokenFromUrl, emailVerified, showToast]);

  const ensureVerified = useCallback(async (): Promise<boolean> => {
    if (emailVerified) return true;

    const mail = email.trim().toLowerCase();
    const code = otp.trim();
    if (!mail || code.length < 4) {
      setError("Enter your email and the 6-digit verification code.");
      return false;
    }

    setIsVerifying(true);
    setError("");
    const result = await verifyEmail({ email: mail, token: code });
    setIsVerifying(false);

    if (!result.status) {
      setError(result.message || "Email verification failed");
      return false;
    }

    persistTokensIfPresent(result.data);
    setEmailVerified(true);
    setContactEmail(mail);
    showToast(result.message || "Email verified", "success");
    return true;
  }, [email, otp, emailVerified, showToast]);

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const verified = await ensureVerified();
      if (!verified) return;

      let pwdResult = await onboardingChangePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!pwdResult.status && !Cookies.get("accessToken") && currentPassword) {
        try {
          await loginUser({
            email: email.trim().toLowerCase(),
            password: currentPassword,
          });
          pwdResult = await onboardingChangePassword({
            currentPassword,
            newPassword,
            confirmPassword,
          });
        } catch (err: unknown) {
          setError(
            err instanceof Error
              ? err.message
              : pwdResult.message || "Could not update password",
          );
          return;
        }
      }

      if (!pwdResult.status) {
        setError(pwdResult.message || "Failed to update password");
        return;
      }

      try {
        await loginUser({
          email: email.trim().toLowerCase(),
          password: newPassword,
        });
      } catch {
        /* keep token if any */
      }

      showToast("Password updated", "success");
      setStep("organisation");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrgError("");
    setOrgLoading(true);

    try {
      if (!Cookies.get("accessToken")) {
        await loginUser({
          email: email.trim().toLowerCase(),
          password: newPassword,
        });
      }

      const res = await signupOrganization({
        businessName: businessName.trim(),
        adminName: adminName.trim(),
        adminLastName: adminLastName.trim(),
        contactEmail: (contactEmail || email).trim().toLowerCase(),
        contactPhoneNumber: contactPhone.trim(),
      });

      const orgId =
        res?.data?.organizationId || res?.data?.id || res?.data?.organisationId;
      const orgName = res?.data?.businessName || businessName.trim();

      if (orgId) {
        Cookies.set("organizationId", String(orgId), {
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          expires: 7,
        });
      }
      if (orgName) {
        Cookies.set("organizationName", orgName, {
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          expires: 7,
        });
        sessionStorage.setItem("organizationName", orgName);
      }

      showToast("Organisation created successfully", "success");
      setStep("done");

      Cookies.remove("accessToken", { path: "/" });
      Cookies.remove("refreshToken", { path: "/" });

      setTimeout(() => {
        router.push(
          `/login?setup=complete&email=${encodeURIComponent(email.trim().toLowerCase())}`,
        );
      }, 1500);
    } catch (err: unknown) {
      setOrgError(
        err instanceof Error ? err.message : "Failed to create organisation",
      );
    } finally {
      setOrgLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-transparent bg-[var(--pt-surface-hover)] p-4 font-medium text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-border)] focus:bg-[var(--pt-surface)] focus:ring-4 focus:ring-[var(--pt-accent-soft)] disabled:opacity-60";

  const busy = isVerifying || isSubmitting;
  const emailLocked = Boolean(emailFromUrl);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-6">
      <div className="flex w-full max-w-110 flex-col items-center">
        <div className="mb-8 rounded-xl bg-[var(--pt-text)] p-3 shadow-lg">
          <Image
            src="/Protrack.svg"
            alt="ProTrack"
            width={32}
            height={32}
            priority
          />
        </div>

        {step === "account" && (
          <div className="w-full animate-in fade-in duration-500">
            <div className="mb-8 text-center">
              <h1 className="mb-2 text-[32px] font-black tracking-tight text-[var(--pt-text)]">
                Activate your account
              </h1>
              <p className="font-medium text-[var(--pt-muted)]">
                {emailFromUrl
                  ? "Confirm the code from your email and set a password"
                  : "Verify your email, then set a new password"}
              </p>
            </div>

            {isVerifying && (
              <div className="mb-4 flex items-center justify-center gap-2 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-3 text-sm text-[var(--pt-muted)]">
                <Loader2 size={16} className="animate-spin" />
                Verifying your email…
              </div>
            )}

            {emailVerified && (
              <div className="mb-4 flex items-center gap-2 rounded-2xl border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900/40 dark:bg-green-950/30">
                <CheckCircle2 size={16} className="shrink-0" />
                Email verified. Set your password below.
              </div>
            )}

            <div className="mb-5 flex gap-3 rounded-2xl border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] p-4 text-sm text-[var(--pt-text)]">
              <KeyRound
                className="mt-0.5 shrink-0 text-[var(--pt-accent)]"
                size={18}
              />
              <div>
                <p className="font-bold">Check your email</p>
                <p className="text-[var(--pt-muted)]">
                  Open the link we sent, or enter the 6-digit code below.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAccountSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${inputClass} ${
                    emailLocked
                      ? "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
                      : ""
                  }`}
                  required
                  readOnly={emailLocked}
                  disabled={busy}
                />
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Verification Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 8))
                  }
                  placeholder="Enter 6-digit code"
                  className={inputClass}
                  required
                  disabled={busy || emailVerified}
                />
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Current / temporary password{" "}
                  <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Password from account creation"
                    className={`${inputClass} pr-12`}
                    required
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
                  >
                    {showCurrent ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Create new password"
                    className={`${inputClass} pr-12`}
                    required
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
                  >
                    {showNew ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className={`${inputClass} pr-12`}
                    required
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
                  >
                    {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] transition-all hover:opacity-90 disabled:opacity-70"
              >
                {busy ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    {isVerifying ? "Verifying email…" : "Saving…"}
                  </>
                ) : (
                  "Verify & continue"
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <Link
                href="/login"
                className="text-sm font-bold text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              >
                ← Back to Sign In
              </Link>
            </div>
          </div>
        )}

        {step === "organisation" && (
          <div className="w-full animate-in fade-in duration-500">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--pt-text)] text-[var(--pt-bg)]">
                <Building2 size={22} />
              </div>
              <h1 className="mb-2 text-[28px] font-black tracking-tight text-[var(--pt-text)]">
                Create your organisation
              </h1>
              <p className="font-medium text-[var(--pt-muted)]">
                One more step before you can sign in
              </p>
            </div>

            {orgError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{orgError}</span>
              </div>
            )}

            <form onSubmit={handleOrgSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Business name
                </label>
                <input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                    Admin first name
                  </label>
                  <input
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                    Admin last name
                  </label>
                  <input
                    value={adminLastName}
                    onChange={(e) => setAdminLastName(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Contact email
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="ml-1 text-sm font-bold text-[var(--pt-text)]">
                  Phone number
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={orgLoading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] transition-all hover:opacity-90 disabled:opacity-70"
              >
                {orgLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Creating…
                  </>
                ) : (
                  "Create organisation"
                )}
              </button>
            </form>
          </div>
        )}

        {step === "done" && (
          <div className="w-full space-y-4 py-10 text-center">
            <CheckCircle2 className="mx-auto text-green-600" size={48} />
            <h1 className="text-2xl font-black text-[var(--pt-text)]">
              You&apos;re all set
            </h1>
            <p className="text-[var(--pt-muted)]">Redirecting to sign in…</p>
            <Loader2 className="mx-auto animate-spin text-[var(--pt-muted)]" />
          </div>
        )}
      </div>
    </div>
  );
}
