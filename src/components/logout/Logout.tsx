"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, ArrowLeft, Loader2, AlertTriangle } from "lucide-react";

export default function Logout() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    await new Promise((resolve) => setTimeout(resolve, 1500));

    document.cookie =
      "accessToken=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 UTC;";

    await new Promise((resolve) => setTimeout(resolve, 300));

    window.location.href = "/login";
  };

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center duration-500 animate-in fade-in zoom-in">
      <div className="relative w-full max-w-md overflow-hidden rounded-[3rem] border border-[var(--pt-border)] bg-[var(--pt-surface)] p-10 text-center text-[var(--pt-text)] shadow-2xl">
        <div className="absolute top-0 left-0 h-2 w-full bg-[var(--pt-text)]" />

        <div className="mb-6 flex justify-center">
          <div className="animate-pulse rounded-4xl bg-[var(--pt-surface-hover)] p-5 text-[var(--pt-text)]">
            <LogOut size={44} />
          </div>
        </div>

        <h1 className="mb-3 text-3xl font-black tracking-tight text-[var(--pt-text)]">
          Confirm Logout
        </h1>
        <p className="mb-10 px-2 text-sm leading-relaxed font-medium text-[var(--pt-muted)]">
          Are you sure you want to exit? You&apos;ll need to log back in to
          manage your tasks and projects.
        </p>

        <div className="space-y-3">
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] py-4 font-bold text-[var(--pt-bg)] shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoggingOut ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Signing out...
              </>
            ) : (
              "Yes, Log me out"
            )}
          </button>

          <button
            type="button"
            disabled={isLoggingOut}
            onClick={() => router.back()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-surface-hover)] py-4 font-bold text-[var(--pt-text)] transition-all hover:opacity-90 disabled:opacity-50"
          >
            <ArrowLeft size={18} />
            Cancel
          </button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-[var(--pt-muted)]">
          <AlertTriangle size={14} />
          <span className="text-[10px] font-bold tracking-widest uppercase">
            Secure Logout
          </span>
        </div>
      </div>
    </div>
  );
}
