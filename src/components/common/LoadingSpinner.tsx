"use client";

import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | number;
  fullscreen?: boolean;
  message?: string;
}

const sizeMap = {
  sm: 24,
  md: 32,
  lg: 48,
};

export default function LoadingSpinner({
  size = "md",
  fullscreen = false,
  message,
}: LoadingSpinnerProps) {
  const iconSize = typeof size === "number" ? size : sizeMap[size];

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <Loader2
        size={iconSize}
        className="animate-spin text-[var(--pt-accent)]"
        strokeWidth={2.5}
      />
      {message && (
        <p className="text-sm font-medium text-[var(--pt-muted)]">{message}</p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--pt-bg)]/80 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return spinner;
}
