// src/components/changeRequest/ChangeRequestHeader.tsx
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
  /** Optional — header no longer shows Add Feedback; kept for compatibility */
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
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-2 text-blue-600">
          <ClipboardList size={20} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          Change Request
        </h1>
        {showCount && !loading && (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-400">
            {count}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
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
                ? "border-blue-300 bg-blue-50 text-blue-600"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            <ListFilter
              size={14}
              className={isFilterApplied ? "text-blue-500" : "text-gray-500"}
            />
            Filter
            {isFilterApplied && (
              <span className="h-2 w-2 rounded-full bg-blue-500" />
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-black px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-gray-800"
          >
            <Plus size={14} /> Change Request
          </button>
        </Link>
      </div>
    </div>
  );
}
