// src/components/change-request/ChangeRequestDataTable.tsx
"use client";

import { useMemo } from "react";
import { MoreVertical } from "lucide-react";
import CustomTable, {
  type Column,
} from "@/components/change-request/CustomTable";
import {
  downloadChangeRequestCSV,
  downloadChangeRequestPDF,
} from "./downloads";
import {
  PriorityBadge,
  ApprovalStatusBadge,
  type Priority,
  type ApprovalStatus,
} from "@/components/common/StatusBadge";

export type TableRow = {
  id: string;
  projectName: string;
  projectId?: string;
  requestedBy: {
    name: string;
    avatar: string;
    isCurrentUser: boolean;
  };
  changeStatus: string;
  approvalStatus: string;
  dateCreated: string;
  typeOfChange?: string;
  likelihoodOfRisk?: string;
};

interface Props {
  rows: TableRow[];
  emptyTitle: string;
  emptySubtitle: string;
  showClearFilters: boolean;
  onClearFilters: () => void;
  activeActionId: string | null;
  setActiveActionId: (id: string | null) => void;
  onViewDetails: (row: TableRow) => void;
  onEdit: (row: TableRow) => void;
  onViewFeedback: (row: TableRow) => void;
  onEditFeedback: (row: TableRow) => void;
  /** Open Add Request Feedback modal pre-filled for this row */
  onAddFeedback: (row: TableRow) => void;
  loading?: boolean;
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
}

function toPriority(value?: string): Priority {
  const v = (value || "").toUpperCase().trim();
  if (v === "HIGH" || v === "CRITICAL") return "HIGH";
  if (v === "MID" || v === "MEDIUM" || v === "MED") return "MID";
  return "LOW";
}

function toApprovalStatus(value?: string): ApprovalStatus {
  const v = (value || "").toUpperCase().trim();
  if (v === "APPROVED") return "APPROVED";
  if (v === "DECLINED" || v === "REJECTED") return "DECLINED";
  return "PENDING";
}

export default function ChangeRequestDataTable({
  rows,
  emptyTitle,
  emptySubtitle,
  showClearFilters,
  onClearFilters,
  activeActionId,
  setActiveActionId,
  onViewDetails,
  onEdit,
  onViewFeedback,
  onEditFeedback,
  onAddFeedback,
  loading = false,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: Props) {
  const columns: Column<TableRow>[] = useMemo(
    () => [
      {
        key: "projectName",
        header: "Project Name",
        cellClassName: "max-w-[220px] truncate font-bold text-[var(--pt-text)]",
        render: (_v, row) => row.projectName || "—",
      },
      {
        key: "requestedBy",
        header: "Request By",
        render: (_v, row) => (
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[9px] font-bold text-[var(--pt-muted)]">
              {row.requestedBy?.avatar || "U"}
            </div>
            <span className="font-semibold text-[var(--pt-text)]">
              {row.requestedBy?.name || "—"}
            </span>
          </div>
        ),
      },
      {
        key: "changeStatus",
        header: "Change Status",
        render: (_v, row) => (
          <PriorityBadge priority={toPriority(row.changeStatus)} />
        ),
      },
      {
        key: "approvalStatus",
        header: "Approval Status",
        render: (_v, row) => (
          <ApprovalStatusBadge status={toApprovalStatus(row.approvalStatus)} />
        ),
      },
      {
        key: "dateCreated",
        header: "Date Created",
        cellClassName: "font-semibold text-[var(--pt-muted)]",
        render: (_v, row) => row.dateCreated || "—",
      },
      {
        key: "actions",
        header: <span className="block text-center">ACTIONS</span>,
        headerClassName: "text-center",
        cellClassName: "relative overflow-visible text-center",
        render: (_v, row) => (
          <div
            className="relative inline-flex justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setActiveActionId(activeActionId === row.id ? null : row.id)
              }
              className="rounded-lg p-1.5 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
              aria-label="Open actions"
            >
              <MoreVertical size={14} />
            </button>

            {activeActionId === row.id && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setActiveActionId(null)}
                />
                <div
                  className="absolute right-0 top-full z-50 mt-1 flex w-48 flex-col overflow-hidden rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-lg"
                  style={{ minWidth: "12rem" }}
                >
                  <button
                    type="button"
                    onClick={() => onViewDetails(row)}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(row)}
                    className="w-full border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    Edit Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onAddFeedback(row);
                      setActiveActionId(null);
                    }}
                    className="w-full border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    Add Request Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewFeedback(row)}
                    className="w-full border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    View Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditFeedback(row)}
                    className="w-full border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    Edit Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadChangeRequestCSV(row as any);
                      setActiveActionId(null);
                    }}
                    className="w-full border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    Download as CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void downloadChangeRequestPDF(row as any);
                      setActiveActionId(null);
                    }}
                    className="w-full border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs font-semibold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                  >
                    Download as PDF
                  </button>
                </div>
              </>
            )}
          </div>
        ),
      },
    ],
    [
      activeActionId,
      setActiveActionId,
      onViewDetails,
      onEdit,
      onAddFeedback,
      onViewFeedback,
      onEditFeedback,
    ],
  );

  return (
    <CustomTable<TableRow>
      data={rows}
      columns={columns}
      rowKey={(row) => row.id}
      loading={loading}
      emptyMessage={emptyTitle}
      emptySubtitle={emptySubtitle}
      showClearFilters={showClearFilters}
      onClearFilters={onClearFilters}
      currentPage={currentPage}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={onPageChange}
      paginationLoading={loading}
    />
  );
}
