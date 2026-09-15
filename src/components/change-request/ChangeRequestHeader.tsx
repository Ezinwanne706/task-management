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
  count: number;
  loading: boolean;
  isFilterApplied: boolean;
  isFilterOpen: boolean;
  onRefresh: () => void;
  onToggleFilter: () => void;
  onAddFeedback: () => void;
  filterPanel: React.ReactNode;
}

export default function ChangeRequestHeader({
  count,
  loading,
  isFilterApplied,
  isFilterOpen,
  onRefresh,
  onToggleFilter,
  onAddFeedback,
  filterPanel,
}: Props) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Title */}
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="shrink-0 rounded-xl border border-gray-100 bg-gray-50 p-2 text-blue-600">
          <ClipboardList size={20} />
        </div>
        <h1 className="truncate text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
          Change Request
        </h1>
        {!loading && (
          <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-400">
            {count}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:justify-end">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:flex-none"
        >
          {loading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          )}
          <span>Refresh</span>
        </button>

        <div className="relative flex-1 sm:flex-none">
          <button
            type="button"
            onClick={onToggleFilter}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors sm:w-auto ${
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

        {/* <button
          type="button"
          onClick={onAddFeedback}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-black px-3 py-2.5 text-xs font-bold text-white hover:bg-gray-800 sm:flex-none sm:px-4"
        >
          <span className="sm:hidden">Feedback</span>
          <span className="hidden sm:inline">Add Request Feedback</span>
        </button> */}

        <Link
          href="/dashboard/changeRequest/requestForm"
          className="inline-flex flex-1 sm:flex-none"
        >
          <button
            type="button"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-black px-3 py-2.5 text-xs font-bold text-white hover:bg-gray-800 sm:px-4"
          >
            <Plus size={14} />
            <span className="sm:hidden">Change</span>
            <span className="hidden sm:inline">Change Request</span>
          </button>
        </Link>
      </div>
    </div>
  );
}
