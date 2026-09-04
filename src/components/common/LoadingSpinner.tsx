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
        className="text-blue-600 animate-spin"
        strokeWidth={2.5}
      />
      {message && (
        <p className="text-sm font-medium text-gray-600">{message}</p>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
        {spinner}
      </div>
    );
  }

  return spinner;
}