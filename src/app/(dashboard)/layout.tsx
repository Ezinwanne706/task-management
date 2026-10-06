"use client";

import { SidebarProvider } from "@/providers/sidebar-provider";
import Sidebar from "@/components/sidebar/Sidebar";
import Header from "@/components/dashboard/header/Header";
import { useSidebar } from "@/providers/sidebar-provider";
import { ToastProvider } from "@/components/ui/toast";
import VideoPortal from "@/components/tutorial/VideoPortal";
import { UserProvider } from "@/context/UserContext";
import { OrgIdSync } from "@/components/OrgIdSync";
import { Toaster } from "react-hot-toast";
import TokenRefreshProvider from "@/components/auth/TokenRefreshProvider";
import { ThemeProvider } from "@/providers/theme-provider";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-[var(--pt-bg)] text-[var(--pt-text)]">
      <Sidebar />

      <div
        className={`transition-all duration-300 ease-in-out ${
          collapsed ? "lg:ml-22" : "lg:ml-68"
        }`}
      >
        <Header />
        <main className="min-h-[calc(100vh-72px)]">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ThemeProvider>
          <UserProvider>
            <TokenRefreshProvider />
            <OrgIdSync />
            <VideoPortal />
            <DashboardLayoutContent>{children}</DashboardLayoutContent>

            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "var(--pt-surface)",
                  color: "var(--pt-text)",
                  fontSize: "13px",
                  border: "1px solid var(--pt-border)",
                },
                success: {
                  iconTheme: {
                    primary: "#10b981",
                    secondary: "#fff",
                  },
                },
                error: {
                  iconTheme: {
                    primary: "#ef4444",
                    secondary: "#fff",
                  },
                },
              }}
            />
          </UserProvider>
        </ThemeProvider>
      </ToastProvider>
    </SidebarProvider>
  );
}
