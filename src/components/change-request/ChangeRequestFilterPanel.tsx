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

const fieldClass =
  "w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3 py-2.5 text-sm text-[var(--pt-text)] focus:outline-none focus:ring-2 focus:ring-[var(--pt-accent)] sm:py-2";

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
      <div
        className="fixed inset-0 z-40 bg-black/40 sm:hidden"
        onClick={onClose}
        aria-hidden
      />

      <div
        className="
          fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto
          rounded-t-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-2xl
          sm:absolute sm:inset-auto sm:right-0 sm:bottom-auto sm:mt-2
          sm:max-h-none sm:w-80 sm:overflow-visible sm:rounded-xl sm:shadow-lg
        "
        role="dialog"
        aria-label="Filters"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--pt-border)] sm:hidden" />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--pt-text)]">Filters</h3>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
              aria-label="Close filters"
            >
              <X size={16} />
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--pt-muted)]">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by ID, project, or type..."
              value={tempFilters.search || ""}
              onChange={(e) =>
                setTempFilters({ ...tempFilters, search: e.target.value })
              }
              className={fieldClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--pt-muted)]">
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
              className={fieldClass}
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="DECLINED">Declined</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--pt-muted)]">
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
              className={fieldClass}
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
              <label className="mb-1 block text-xs font-medium text-[var(--pt-muted)]">
                From Date
              </label>
              <input
                type="date"
                value={tempFilters.fromDate || ""}
                onChange={(e) =>
                  setTempFilters({ ...tempFilters, fromDate: e.target.value })
                }
                className={fieldClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--pt-muted)]">
                To Date
              </label>
              <input
                type="date"
                value={tempFilters.toDate || ""}
                onChange={(e) =>
                  setTempFilters({ ...tempFilters, toDate: e.target.value })
                }
                className={fieldClass}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-[var(--pt-border)] pt-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClear}
              className="px-4 py-2.5 text-xs font-medium text-[var(--pt-muted)] sm:py-2"
            >
              Clear All
            </button>
            <button
              type="button"
              onClick={onApply}
              className="flex-1 rounded-lg bg-[var(--pt-accent)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 sm:py-2"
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
      <span className="w-full text-xs font-medium text-[var(--pt-muted)] sm:w-auto">
        Active filters:
      </span>
      {active.map(([key, value]) => (
        <span
          key={key}
          className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-[var(--pt-accent-soft)] px-2 py-1 text-xs font-medium text-[var(--pt-accent)]"
        >
          <span className="truncate">
            {labels[key] || key}: {String(value)}
          </span>
          <button
            type="button"
            onClick={() => onRemove(key as keyof FilterState)}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label={`Remove ${labels[key] || key} filter`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="text-xs font-medium text-red-500 hover:text-red-600"
      >
        Clear all
      </button>
    </div>
  );
}