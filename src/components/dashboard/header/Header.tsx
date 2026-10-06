"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/providers/sidebar-provider";
import { routeConfigs } from "@/lib/routes";
import {
  SearchInput,
  ProfileMenu,
  MobileMenuButton,
  OrganizationBadge,
} from "@/components/dashboard/header/HeaderComponents";

export default function Header() {
  const pathname = usePathname();
  const { collapsed, toggleSidebar } = useSidebar();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const routeConfig = routeConfigs[pathname] || {
    title: "Dashboard",
    showSearch: true,
  };

  const getSidebarWidth = () => {
    if (isMobile) return 0;
    return collapsed ? 88 : 272;
  };

  return (
    <>
      <header
        className="fixed top-0 z-30 w-full border-b border-[var(--pt-border)] bg-[var(--pt-surface)] lg:left-(--sidebar-width) lg:w-[calc(100%-var(--sidebar-width))]"
        style={
          {
            "--sidebar-width": `${getSidebarWidth()}px`,
          } as React.CSSProperties
        }
      >
        <div className="flex h-16 items-center justify-between px-4 md:px-6 lg:h-18 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-6">
            <MobileMenuButton toggleSidebar={toggleSidebar} />
            <OrganizationBadge />
          </div>

          {routeConfig.showSearch && (
            <div className="mx-8 hidden max-w-md flex-1 items-center lg:flex">
              <SearchInput />
            </div>
          )}

          <div className="flex shrink-0 items-center gap-2 md:gap-4">
            {routeConfig.showSearch && (
              <div className="lg:hidden">
                <SearchInput />
              </div>
            )}
            <ProfileMenu />
          </div>
        </div>
      </header>

      <div className="h-16 lg:h-18" />
    </>
  );
}
