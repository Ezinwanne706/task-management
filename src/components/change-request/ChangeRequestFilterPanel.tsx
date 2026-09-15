// src/components/changeRequest/ChangeRequestFilterPanel.tsx
"use client";

import { X } from "lucide-react";

export type FilterState = {
  approvalStatus?: string;
  likelihoodOfRisk?: string;
  riskValue?: string;
  search?: string;
  projectId?: string;
  fromDate?: string;
  toDate?: string;
};

interface PanelProps {
  isOpen: boolean;
  tempFilters: FilterState;
  setTempFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onClose: () => void;
  onApply: () => void;
  onClear: () => void;
}

export function ChangeRequestFilterDropdown({
  isOpen,
  tempFilters,
  setTempFilters,
  onClose,
  onApply,
  onClear,
}: PanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 sm:hidden"
        onClick={onClose}
        aria-hidden
      />

      {/*
        Mobile: bottom sheet (full width)
        sm+: anchored dropdown under the Filter button (parent should be relative)
      */}
      <div
        className="
          fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto
          rounded-t-2xl border border-gray-200 bg-white p-4 shadow-2xl
          sm:absolute sm:inset-auto sm:right-0 sm:bottom-auto sm:mt-2
          sm:max-h-none sm:w-80 sm:overflow-visible sm:rounded-xl sm:shadow-lg
        "
        role="dialog"
        aria-label="Filters"
      >
        {/* Drag hint on mobile */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-200 sm:hidden" />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">Filters</h3>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              aria-label="Close filters"
            >
              <X size={16} />
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by ID, project, or type..."
              value={tempFilters.search || ""}
              onChange={(e) =>
                setTempFilters({ ...tempFilters, search: e.target.value })
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:py-2"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Approval Status
            </label>
            <select
              value={tempFilters.approvalStatus || ""}
              onChange={(e) =>
                setTempFilters({
                  ...tempFilters,
                  approvalStatus: e.target.value,
                })
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:py-2"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="DECLINED">Declined</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Risk Level
            </label>
            <select
              value={tempFilters.likelihoodOfRisk || ""}
              onChange={(e) =>
                setTempFilters({
                  ...tempFilters,
                  likelihoodOfRisk: e.target.value,
                })
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:py-2"
            >
              <option value="">All Risks</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                From Date
              </label>
              <input
                type="date"
                value={tempFilters.fromDate || ""}
                onChange={(e) =>
                  setTempFilters({ ...tempFilters, fromDate: e.target.value })
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-700">
                To Date
              </label>
              <input
                type="date"
                value={tempFilters.toDate || ""}
                onChange={(e) =>
                  setTempFilters({ ...tempFilters, toDate: e.target.value })
                }
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 sm:py-2"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClear}
              className="px-4 py-2.5 text-xs font-medium text-gray-600 sm:py-2"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={onApply}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 sm:py-2"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

interface ChipsProps {
  filters: FilterState;
  onRemove: (key: keyof FilterState) => void;
  onClear: () => void;
}

export function ChangeRequestFilterChips({
  filters,
  onRemove,
  onClear,
}: ChipsProps) {
  const active = Object.entries(filters).filter(([, v]) => v);
  if (active.length === 0) return null;

  const labels: Record<string, string> = {
    approvalStatus: "Status",
    likelihoodOfRisk: "Risk Level",
    riskValue: "Risk Value",
    search: "Search",
    projectId: "Project",
    fromDate: "From Date",
    toDate: "To Date",
  };

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <span className="w-full text-xs font-medium text-gray-500 sm:w-auto">
        Active filters:
      </span>
      {active.map(([key, value]) => (
        <span
          key={key}
          className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700"
        >
          <span className="truncate">
            {labels[key] || key}: {String(value)}
          </span>
          <button
            type="button"
            onClick={() => onRemove(key as keyof FilterState)}
            className="shrink-0 text-blue-400 hover:text-blue-600"
            aria-label={`Remove ${labels[key] || key} filter`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-medium text-red-500 hover:text-red-700"
      >
        Clear all
      </button>
    </div>
  );
}
