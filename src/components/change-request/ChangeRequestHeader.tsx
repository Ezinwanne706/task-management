"use client";

import {
  ClipboardList,
  Loader2,
  ListFilter,
  ChevronDown,
  Plus,
} from "lucide-react";
import Link from "next/link";

interface Props {
  count?: number;
  loading: boolean;
  isFilterApplied: boolean;
  isFilterOpen: boolean;
  onRefresh: () => void;
  onToggleFilter: () => void;
  onAddFeedback?: () => void;
  filterPanel: React.ReactNode;
  showCount?: boolean;
}

export default function ChangeRequestHeader({
  count = 0,
  loading,
  isFilterApplied,
  isFilterOpen,
  onRefresh,
  onToggleFilter,
  filterPanel,
  showCount = false,
}: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2.5">
        <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-2 text-[var(--pt-accent)]">
          <ClipboardList size={20} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[var(--pt-text)]">
          Change Request
        </h1>
        {showCount && !loading && (
          <span className="rounded-full bg-[var(--pt-surface-hover)] px-2 py-0.5 text-xs text-[var(--pt-muted)]">
            {count}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3 py-2.5 text-xs font-bold text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)] disabled:opacity-50"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : null}
          Refresh
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={onToggleFilter}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
              isFilterApplied
                ? "border-[var(--pt-accent)] bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
                : "border-[var(--pt-border)] bg-[var(--pt-surface)] text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
            }`}
          >
            <ListFilter
              size={14}
              className={
                isFilterApplied
                  ? "text-[var(--pt-accent)]"
                  : "text-[var(--pt-muted)]"
              }
            />
            Filter
            {isFilterApplied && (
              <span className="h-2 w-2 rounded-full bg-[var(--pt-accent)]" />
            )}
            <ChevronDown
              size={14}
              className={`transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
            />
          </button>
          {filterPanel}
        </div>

        <Link href="/dashboard/changeRequest/requestForm">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--pt-text)] px-4 py-2.5 text-xs font-bold text-[var(--pt-bg)] transition-colors hover:opacity-90"
          >
            <Plus size={14} /> Change Request
          </button>
        </Link>
      </div>
    </div>
  );
}
