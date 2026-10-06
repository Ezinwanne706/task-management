"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { useSidebar } from "@/providers/sidebar-provider";
import { cn } from "@/lib/utils";

interface NavigationItem {
  name: string;
  icon: string;
  href: string;
}

const navigationItems: NavigationItem[] = [
  { name: "Dashboard", icon: "/Widget.svg", href: "/dashboard" },
  {
    name: "Departments",
    icon: "/Ferris Wheel-2.svg",
    href: "/dashboard/departments",
  },
  { name: "Users", icon: "/Workshop.svg", href: "/dashboard/teamleads" },
  { name: "Projects", icon: "/Folder copy.svg", href: "/dashboard/project" },
  {
    name: "My Tasks",
    icon: "/Document Add-2.svg",
    href: "/dashboard/my-tasks",
  },
  { name: "Reports", icon: "/reports.svg", href: "/dashboard/reports" },
  {
    name: "Change Request",
    icon: "/pencil-line-4.svg",
    href: "/dashboard/changeRequest",
  },
  {
    name: "Approvals",
    icon: "/Check Square.svg",
    href: "/dashboard/projectApproval",
  },
];

const bottomItems: NavigationItem[] = [
  {
    name: "Approval Workflow",
    icon: "/Roles.svg",
    href: "/dashboard/approvalWorkflow",
  },
  {
    name: "Roles & Permissions",
    icon: "/Roles.svg",
    href: "/dashboard/roles",
  },
  { name: "Support", icon: "/support.svg", href: "/dashboard/support" },
  { name: "Settings", icon: "/Settings1.svg", href: "/dashboard/settings" },
  { name: "Logout", icon: "/Logout-5.svg", href: "/dashboard/logout" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { collapsed, toggleSidebar } = useSidebar();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname?.startsWith(href + "/");
  };

  const handleMobileToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  const EXPANDED_WIDTH = 272;
  const COLLAPSED_WIDTH = 88;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        type="button"
        onClick={handleMobileToggle}
        className="fixed top-4 left-4 z-50 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2.5 shadow-lg transition-all duration-200 hover:bg-[var(--pt-surface-hover)] md:hidden"
        aria-label="Toggle menu"
      >
        <Menu
          className="h-5 w-5 text-[var(--pt-text)]"
          suppressHydrationWarning
        />
      </button>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-40 hidden h-screen border-r border-[var(--pt-border)] bg-[var(--pt-surface)] transition-all duration-300 md:flex md:flex-col",
          "shadow-[0px_4px_24px_0px_rgba(0,0,0,0.08)]",
        )}
        style={{
          width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
        }}
      >
        <div className="relative flex h-18 items-center justify-between border-b border-[var(--pt-border)] px-6">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <Image
                src="/Protrack.svg"
                alt="Logo"
                width={32}
                height={32}
                priority
              />
              <span className="text-xl font-normal text-[var(--pt-text)]">
                ProTrack
              </span>
            </div>
          ) : (
            <div className="mx-auto">
              <Image
                src="/Protrack.svg"
                alt="Logo"
                width={28}
                height={28}
                priority
              />
            </div>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            className="absolute top-6 -right-4 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm transition-colors hover:bg-[var(--pt-surface-hover)]"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 text-[var(--pt-muted)]" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-[var(--pt-muted)]" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              target={item.name === "Project Request" ? "_blank" : undefined}
              rel={
                item.name === "Project Request"
                  ? "noopener noreferrer"
                  : undefined
              }
              className={cn(
                "group relative flex items-center rounded-[10px] p-3 transition-colors",
                isActive(item.href)
                  ? "bg-[var(--pt-accent-soft)] text-[var(--pt-text)]"
                  : "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]",
                collapsed ? "justify-center" : "",
                item.name === "Project Request"
                  ? "text-[var(--pt-accent)] hover:bg-[var(--pt-accent-soft)]"
                  : "",
              )}
            >
              {isActive(item.href) && !collapsed && (
                <div className="absolute top-1/2 left-0 h-10 w-1 -translate-y-1/2 rounded-r-full bg-[var(--pt-accent)]" />
              )}
              <Image
                src={item.icon}
                alt=""
                width={20}
                height={20}
                className={isActive(item.href) ? "opacity-100" : "opacity-70"}
              />
              {!collapsed && (
                <span className="ml-3 text-sm font-medium whitespace-nowrap">
                  {item.name}
                </span>
              )}
              {item.name === "Project Request" && !collapsed && (
                <span className="ml-auto rounded-full bg-[var(--pt-surface-hover)] px-2 py-0.5 text-[10px] text-[var(--pt-muted)]">
                  New Tab
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="space-y-1 px-4 pb-6">
          {bottomItems.map((item) => {
            const isLogout = item.name === "Logout";
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-[10px] p-3 transition-colors",
                  isLogout
                    ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    : "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]",
                  collapsed ? "justify-center" : "",
                )}
              >
                <Image src={item.icon} alt="" width={20} height={20} />
                {!collapsed && (
                  <span className="ml-3 text-sm font-medium whitespace-nowrap">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <>
        <div
          className={cn(
            "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 md:hidden",
            mobileOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0",
          )}
          onClick={handleMobileToggle}
        />

        <aside
          className={cn(
            "fixed top-0 left-0 z-50 flex h-full w-70 flex-col bg-[var(--pt-surface)] shadow-2xl transition-transform duration-300 ease-in-out sm:w-75 md:hidden",
          )}
          style={{
            transform: mobileOpen ? "translateX(0)" : "translateX(-100%)",
          }}
        >
          <div className="flex h-18 items-center justify-between border-b border-[var(--pt-border)] px-6">
            <div className="flex items-center gap-3">
              <Image
                src="/Protrack.svg"
                alt="Logo"
                width={32}
                height={32}
                priority
              />
              <span className="text-xl font-bold text-[var(--pt-text)]">
                ProTrack
              </span>
            </div>
            <button
              type="button"
              onClick={handleMobileToggle}
              className="rounded-lg p-2 transition-colors hover:bg-[var(--pt-surface-hover)]"
              aria-label="Close menu"
            >
              <X className="h-5 w-5 text-[var(--pt-muted)]" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-6">
            <div className="space-y-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick}
                  target={
                    item.name === "Project Request" ? "_blank" : undefined
                  }
                  rel={
                    item.name === "Project Request"
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className={cn(
                    "flex items-center rounded-xl p-3 transition-colors",
                    isActive(item.href)
                      ? "bg-[var(--pt-accent-soft)] text-[var(--pt-text)]"
                      : "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]",
                    item.name === "Project Request"
                      ? "text-[var(--pt-accent)] hover:bg-[var(--pt-accent-soft)]"
                      : "",
                  )}
                >
                  <Image src={item.icon} alt="" width={20} height={20} />
                  <span className="ml-3 text-sm font-medium">{item.name}</span>
                  {item.name === "Project Request" && (
                    <span className="ml-auto rounded-full bg-[var(--pt-surface-hover)] px-2 py-0.5 text-[10px] text-[var(--pt-muted)]">
                      New Tab
                    </span>
                  )}
                </Link>
              ))}
            </div>

            <div className="mt-6 space-y-1 border-t border-[var(--pt-border)] pt-6">
              {bottomItems.map((item) => {
                const isLogout = item.name === "Logout";
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={cn(
                      "flex items-center rounded-xl p-3 transition-colors",
                      isLogout
                        ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        : "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]",
                    )}
                  >
                    <Image src={item.icon} alt="" width={20} height={20} />
                    <span className="ml-3 text-sm font-medium">
                      {item.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </aside>
      </>

      {/* Spacer for desktop layout */}
      <div
        className="hidden shrink-0 transition-all duration-300 md:block"
        style={{
          width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
        }}
      />
    </>
  );
}
