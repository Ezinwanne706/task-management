'use client';

import { SidebarProvider } from '@/providers/sidebar-provider';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/dashboard/header/Header';
import { useSidebar } from '@/providers/sidebar-provider';
import { ToastProvider } from '@/components/ui/toast';
import VideoPortal from '@/components/tutorial/VideoPortal';
import { UserProvider } from '@/context/UserContext';   // ← Added this import

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar();

  const EXPANDED_WIDTH = 272; 
  const COLLAPSED_WIDTH = 88;
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
  
      <div 
        className={`transition-all duration-300 ease-in-out ${
          collapsed ? 'lg:ml-22' : 'lg:ml-68'
        }`}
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
      <ToastProvider>
        <UserProvider>                   
          <VideoPortal/>
          <DashboardLayoutContent>{children}</DashboardLayoutContent>
        </UserProvider>               
      </ToastProvider>
    </SidebarProvider>
  );
}