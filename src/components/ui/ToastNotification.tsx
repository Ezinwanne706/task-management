// components/ui/ToastNotification.tsx
"use client";

import { useEffect } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";
import { ToastType } from "./toast";

interface ToastNotificationProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

export function ToastNotification({
  message,
  type,
  onClose,
  duration = 3000,
}: ToastNotificationProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  /**
   * Toast chrome uses semantic colours for the tone (green/red/blue)
   * so users instantly recognise success/error/info, while the surface,
   * border tint, and hover states respect light/dark themes.
   */
  const bgColor = {
    success:
      "bg-green-50 border-green-200 dark:bg-green-950/40 dark:border-green-900/60",
    error: "bg-red-50 border-red-200 dark:bg-red-950/40 dark:border-red-900/60",
    info: "bg-blue-50 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900/60",
  }[type];

  const textColor = {
    success: "text-green-800 dark:text-green-200",
    error: "text-red-800 dark:text-red-200",
    info: "text-blue-800 dark:text-blue-200",
  }[type];

  const Icon = type === "success" ? CheckCircle : XCircle;

  return (
    <div
      className={`fixed top-10 left-1/2 z-[100] flex w-full max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border p-4 shadow-lg duration-500 animate-in slide-in-from-top-full ${bgColor}`}
      style={{ isolation: "isolate" }}
    >
      <div className="flex-shrink-0">
        <Icon className={`h-5 w-5 ${textColor}`} />
      </div>
      <div className="flex-1">
        <h3 className={`text-sm font-black tracking-wider ${textColor}`}>
          {type === "success" ? "Successful!" : ""}
        </h3>
        <p className={`text-sm font-bold tracking-tight ${textColor}`}>
          {message}
        </p>
      </div>
      <button
        onClick={onClose}
        className={`ml-2 rounded-lg p-1 transition-colors hover:bg-[var(--pt-surface-hover)] ${textColor}`}
      >
        <X className="h-4 w-4 opacity-50 hover:opacity-100" />
      </button>
    </div>
  );
}
