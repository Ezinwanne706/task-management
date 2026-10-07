"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useUser } from "@/context/UserContext";
import { LogOut, User, Settings, ChevronDown } from "lucide-react";

export default function UserMenu() {
  const { realUser } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!realUser) return null;

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-[var(--pt-surface-hover)]"
      >
        <img
          // src={realUser.avatar}
          alt={realUser.fullName}
          className="h-8 w-8 rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface-hover)]"
        />
        <span className="hidden text-sm font-medium text-[var(--pt-text)] md:block">
          {realUser.fullName}
        </span>
        <ChevronDown size={16} className="text-[var(--pt-muted)]" />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-lg">
          <div className="border-b border-[var(--pt-border)] px-4 py-2">
            <p className="text-xs text-[var(--pt-muted)]">Signed in as</p>
            <p className="truncate text-sm font-semibold text-[var(--pt-text)]">
              {realUser.email}
            </p>
          </div>

          <Link
            href="/profile"
            className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
            onClick={() => setIsOpen(false)}
          >
            <User size={16} />
            Profile
          </Link>

          <Link
            href="/settings"
            className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
            onClick={() => setIsOpen(false)}
          >
            <Settings size={16} />
            Settings
          </Link>

          <Link
            href="/logout"
            className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            onClick={() => setIsOpen(false)}
          >
            <LogOut size={16} />
            Sign out
          </Link>
        </div>
      )}
    </div>
  );
}