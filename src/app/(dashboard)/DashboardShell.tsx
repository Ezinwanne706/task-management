'use client';

import { useSidebar } from '@/providers/sidebar-provider';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/dashboard/header/Header';

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { collapsed } = useSidebar();

  const EXPANDED_WIDTH = 272;
  const COLLAPSED_WIDTH = 88;

  return (
    <div className="relative min-h-screen bg-gray-50">
      <Sidebar />

      <div
        className="transition-all duration-300 ease-in-out"
        style={{
          marginLeft: collapsed
            ? `${COLLAPSED_WIDTH}px`
            : `${EXPANDED_WIDTH}px`,
        }}
      >
        <Header />
        <main className="pt-[72px] p-6">{children}</main>
      </div>
    </div>
  );
}
