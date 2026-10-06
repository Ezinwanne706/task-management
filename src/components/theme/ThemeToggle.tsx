"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Moon, Sun } from "lucide-react";
import { type ThemeMode, useTheme } from "@/providers/theme-provider";

const OPTIONS: {
  value: ThemeMode;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    value: "light",
    label: "Light mode",
    description: "Original ProTrack look",
    icon: <Sun size={16} className="text-amber-500" />,
  },
  {
    value: "dark",
    label: "Dark mode",
    description: "Low-light friendly",
    icon: <Moon size={16} className="text-slate-400" />,
  },
];

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointer = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  const current = OPTIONS.find((o) => o.value === theme) ?? OPTIONS[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-2.5 py-2 text-xs font-bold text-[var(--pt-text)] shadow-xs transition hover:bg-[var(--pt-surface-hover)]"
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Theme"
      >
        <span className="flex h-5 w-5 items-center justify-center">
          {current.icon}
        </span>
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown
          size={14}
          className={`text-[var(--pt-muted)] transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-lg"
        >
          {OPTIONS.map((opt) => {
            const selected = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setTheme(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition hover:bg-[var(--pt-surface-hover)] ${
                  selected ? "bg-[var(--pt-accent-soft)]" : ""
                }`}
              >
                <span className="mt-0.5">{opt.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-[var(--pt-text)]">
                    {opt.label}
                  </span>
                  <span className="block text-[10px] font-medium text-[var(--pt-muted)]">
                    {opt.description}
                  </span>
                </span>
                {selected && (
                  <Check
                    size={14}
                    className="mt-0.5 shrink-0 text-[var(--pt-accent)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}