// src/components/changeRequest/ChangeRequestHeader.tsx
"use client";

import { ClipboardList, Loader2, ListFilter, ChevronDown, Plus } from "lucide-react";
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
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2.5">
        <div className="p-2 text-blue-600 border border-gray-100 bg-gray-50 rounded-xl">
          <ClipboardList size={20} />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-gray-900">
          Change Request
        </h1>
        {!loading && (
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {count}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          )}
          Refresh
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={onToggleFilter}
            className={`inline-flex items-center gap-1.5 px-3 py-2.5 border rounded-xl text-xs font-bold transition-colors ${
              isFilterApplied
                ? "bg-blue-50 border-blue-300 text-blue-600"
                : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
            }`}
          >
            <ListFilter
              size={14}
              className={isFilterApplied ? "text-blue-500" : "text-gray-500"}
            />
            Filter
            {isFilterApplied && (
              <span className="w-2 h-2 bg-blue-500 rounded-full" />
            )}
            <ChevronDown
              size={14}
              className={`transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
            />
          </button>
          {filterPanel}
        </div>

        <button
          type="button"
          onClick={onAddFeedback}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl"
        >
          Add Request Feedback
        </button>

        <Link href="/dashboard/changeRequest/requestForm">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl"
          >
            <Plus size={14} /> Create Request
          </button>
        </Link>
      </div>
    </div>
  );
}