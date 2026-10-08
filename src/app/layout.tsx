// src/app/layout.tsx
import type { Metadata } from "next";
import { DM_Sans, Geist } from "next/font/google";
import { NextStepProvider, NextStep } from "nextstepjs";
import "./globals.css";
import { SidebarProvider } from "@/providers/sidebar-provider";
import HydrationProvider from "@/providers/HydrationProvider";
import { ProjectProvider } from "@/context/ProjectContext";
import { UserProvider } from "@/context/UserContext";
import steps from "@/components/tutorial/Tour";
import { ToastProvider } from "@/components/ui/toast";
import { OrgIdSync } from "@/components/OrgIdSync";
import TanstackProvider from "@/components/TanstackProvider";
import { ThemeProvider } from "@/providers/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProTrack-Management – Executive Dashboard",
  description: "Organization-wide overview and team performance metrics",
};

/** Runs before paint so login keeps dark mode after logout */
const themeInitScript = `
(function () {
  try {
    var t = localStorage.getItem("protrack-theme");
    if (t === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${dmSans.variable} ${geistSans.variable} font-sans antialiased min-h-screen bg-[var(--pt-bg)] text-[var(--pt-text)]`}
      >
        <ThemeProvider>
          <TanstackProvider>
            <UserProvider>
              <ProjectProvider>
                <SidebarProvider>
                  <HydrationProvider>
                    <NextStepProvider>
                      <ToastProvider>
                        <OrgIdSync />
                        <NextStep steps={steps}>{children}</NextStep>
                      </ToastProvider>
                    </NextStepProvider>
                  </HydrationProvider>
                </SidebarProvider>
              </ProjectProvider>
            </UserProvider>
          </TanstackProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
