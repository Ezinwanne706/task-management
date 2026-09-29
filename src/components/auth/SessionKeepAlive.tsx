// "use client";

// import { useEffect } from "react";
// import {
//   ensureFreshAccessToken,
//   getRefreshDelayMs,
//   clearAuthTokens,
// } from "@/actions/auth/refreshToken";

// const MIN_DELAY_MS = 5_000;
// const RETRY_MS = 10_000;
// const MAX_FAILURES = 5;

// /**
//  * Schedules refresh for ~2s after access JWT expires (15 min),
//  * same idea as colleague's useSessionRefresh.
//  */
// export default function SessionKeepAlive() {
//   useEffect(() => {
//     let cancelled = false;
//     let timer: ReturnType<typeof setTimeout> | undefined;
//     let failures = 0;

//     const schedule = (ms: number) => {
//       if (cancelled) return;
//       clearTimeout(timer);
//       timer = setTimeout(run, Math.max(ms, MIN_DELAY_MS));
//     };

//     const endSession = () => {
//       cancelled = true;
//       clearTimeout(timer);
//       clearAuthTokens();
//       if (window.location.pathname !== "/login") {
//         window.location.href = "/login?expired=true";
//       }
//     };

//     const run = async () => {
//       if (cancelled) return;

//       const delay = getRefreshDelayMs();
//       if (delay > 0) {
//         schedule(delay);
//         return;
//       }

//       // Access JWT expired → refresh now
//       const outcome = await ensureFreshAccessToken();
//       if (cancelled) return;

//       if (outcome === "fresh" || outcome === "refreshed") {
//         failures = 0;
//         schedule(getRefreshDelayMs());
//         return;
//       }

//       if (outcome === "no-session") {
//         endSession();
//         return;
//       }

//       // failed — retry a few times (network blips); don't kill session on first fail
//       failures += 1;
//       if (failures >= MAX_FAILURES) {
//         endSession();
//         return;
//       }
//       schedule(RETRY_MS);
//     };

//     run();

//     const onVisible = () => {
//       void run();
//     };
//     window.addEventListener("focus", onVisible);
//     document.addEventListener("visibilitychange", () => {
//       if (document.visibilityState === "visible") onVisible();
//     });

//     return () => {
//       cancelled = true;
//       clearTimeout(timer);
//       window.removeEventListener("focus", onVisible);
//     };
//   }, []);

//   return null;
// }