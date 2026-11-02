// src/components/auth/TokenRefreshProvider.tsx
"use client";

import { useEffect } from "react";
import {
  startTokenRefreshScheduler,
  stopTokenRefreshScheduler,
} from "@/actions/auth/refreshToken";
import { getAccessToken } from "@/actions/auth/tokenStorage";

/**
 * Starts the background token refresh scheduler for the lifetime of the app.
 * Mount this once inside your dashboard layout (client-side).
 */
export default function TokenRefreshProvider() {
  useEffect(() => {
    const token = getAccessToken();
    if (token) {
    //   console.log("🔄 Starting scheduler...");
      startTokenRefreshScheduler();
    }

    // Handle tab refocus — the browser throttles timers in background tabs,
    // so when the user comes back we immediately re-evaluate.
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        startTokenRefreshScheduler();
      }
    };

    window.addEventListener("focus", handleVisibility);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopTokenRefreshScheduler();
      window.removeEventListener("focus", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return null;
}
