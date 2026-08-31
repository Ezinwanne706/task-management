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
    <div className="absolute right-0 z-50 p-4 mt-2 bg-white border border-gray-200 shadow-lg w-80 rounded-xl">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Filters</h3>
          <button type="button" onClick={onClose}>
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        <div>
          <label className="block mb-1 text-xs font-medium text-gray-700">Search</label>
          <input
            type="text"
            placeholder="Search by ID, project, or type..."
            value={tempFilters.search || ""}
            onChange={(e) =>
              setTempFilters({ ...tempFilters, search: e.target.value })
            }
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block mb-1 text-xs font-medium text-gray-700">
            Approval Status
          </label>
          <select
            value={tempFilters.approvalStatus || ""}
            onChange={(e) =>
              setTempFilters({ ...tempFilters, approvalStatus: e.target.value })
            }
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="DECLINED">Declined</option>
          </select>
        </div>

        <div>
          <label className="block mb-1 text-xs font-medium text-gray-700">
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
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Risks</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block mb-1 text-xs font-medium text-gray-700">
              From Date
            </label>
            <input
              type="date"
              value={tempFilters.fromDate || ""}
              onChange={(e) =>
                setTempFilters({ ...tempFilters, fromDate: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block mb-1 text-xs font-medium text-gray-700">
              To Date
            </label>
            <input
              type="date"
              value={tempFilters.toDate || ""}
              onChange={(e) =>
                setTempFilters({ ...tempFilters, toDate: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={onClear}
            className="px-4 py-2 text-xs font-medium text-gray-600"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onApply}
            className="flex-1 px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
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
    <div className="flex flex-wrap items-center gap-2 mt-2">
      <span className="text-xs font-medium text-gray-500">Active filters:</span>
      {active.map(([key, value]) => (
        <span
          key={key}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 rounded-full bg-blue-50"
        >
          {labels[key] || key}: {String(value)}
          <button
            type="button"
            onClick={() => onRemove(key as keyof FilterState)}
            className="text-blue-400 hover:text-blue-600"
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