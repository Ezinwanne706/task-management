"use client";

import { useState, useEffect } from "react";
import { CheckCircle, LifeBuoy } from "lucide-react";
import FaqSection from "@/components/support/FaqSection";

export default function SupportComponent() {
  const [toast, setToast] = useState({ show: false, msg: "" });

  const triggerToast = (msg: string) => setToast({ show: true, msg });

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast({ ...toast, show: false }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8">
      {toast.show && (
        <div className="fixed right-8 top-8 z-100 flex items-center gap-3 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-6 py-4 text-[var(--pt-text)] shadow-2xl animate-in fade-in slide-in-from-right-10 duration-500">
          <div className="rounded-full bg-green-500 p-1">
            <CheckCircle size={18} className="text-white" />
          </div>
          <p className="text-sm font-semibold tracking-wide">{toast.msg}</p>
        </div>
      )}

      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="rounded-3xl bg-[var(--pt-accent-soft)] p-4 text-[var(--pt-accent)] shadow-sm">
            <LifeBuoy size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-[var(--pt-text)]">
              Support Center
            </h1>
            <p className="text-sm font-medium text-[var(--pt-muted)]">
              Everything you need to master your workflow.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-16">
        <section>
          <FaqSection />
        </section>
      </div>
    </div>
  );
}