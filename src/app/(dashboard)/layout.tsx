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
// import SessionKeepAlive from '@/components/auth/SessionKeepAlive';
import TokenRefreshProvider from "@/components/auth/TokenRefreshProvider";

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50">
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
        <UserProvider>
          {/* Keep access token fresh while user is on the dashboard */}
          {/* <SessionKeepAlive /> */}
          <TokenRefreshProvider />
          <OrgIdSync />
          <VideoPortal />
          <DashboardLayoutContent>{children}</DashboardLayoutContent>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "#fff",
                color: "#333",
                fontSize: "13px",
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
      </ToastProvider>
    </SidebarProvider>
  );
}
