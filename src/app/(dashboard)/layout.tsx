'use client';

import { SidebarProvider } from '@/providers/sidebar-provider';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/dashboard/header/Header';
import { useSidebar } from '@/providers/sidebar-provider';
// Add this import (adjust based on your toast library)
import { ToastProvider } from '@/components/ui/toast'; // Or from '@radix-ui/react-toast' if using Radix directly

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();
  const EXPANDED_WIDTH = 272;
  const COLLAPSED_WIDTH = 88;
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div 
        className="transition-all duration-300 ease-in-out"
        style={{ marginLeft: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px` }}
      >
        <Header />
        <main className="min-h-[calc(100vh-72px)]">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      {/* Wrap everything in ToastProvider */}
      <ToastProvider>
        <DashboardLayoutContent>{children}</DashboardLayoutContent>
      </ToastProvider>
    </SidebarProvider>
  );
}