// src/components/changeRequest/ChangeRequestDataTable.tsx
"use client";

import { useMemo } from "react";
import { Flag, MoreVertical } from "lucide-react";
import CustomTable, { type Column } from "./CustomTable";
import {
  downloadChangeRequestCSV,
  downloadChangeRequestPDF,
} from "./downloads";

export type TableRow = {
  id: string;
  projectName: string;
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
  loading?: boolean;
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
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
        cellClassName: "max-w-[220px] truncate font-bold text-gray-900",
        render: (_v, row) => row.projectName || "—",
      },
      {
        key: "requestedBy",
        header: "Request By",
        render: (_v, row) => (
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border bg-gray-100 text-[9px] font-bold text-gray-600">
              {row.requestedBy?.avatar || "U"}
            </div>
            <span className="font-semibold text-gray-700">
              {row.requestedBy?.name || "—"}
            </span>
          </div>
        ),
      },
      {
        key: "changeStatus",
        header: "Change Status",
        render: (_v, row) => (
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold ${
              row.changeStatus === "High"
                ? "border-red-100 bg-red-50 text-red-600"
                : row.changeStatus === "Mid"
                  ? "border-amber-100 bg-amber-50 text-amber-600"
                  : "border-green-100 bg-green-50 text-green-600"
            }`}
          >
            <Flag size={11} fill="currentColor" /> {row.changeStatus}
          </span>
        ),
      },
      {
        key: "approvalStatus",
        header: "Approval Status",
        render: (_v, row) => (
          <span
            className={`inline-block min-w-[76px] rounded-full border px-3 py-1 text-center text-[11px] font-semibold ${
              row.approvalStatus === "Approved"
                ? "border-green-200 bg-green-50/60 text-green-600"
                : row.approvalStatus === "Declined"
                  ? "border-red-200 bg-red-50/60 text-red-500"
                  : "border-amber-200 bg-amber-50/60 text-amber-500"
            }`}
          >
            {row.approvalStatus}
          </span>
        ),
      },
      {
        key: "dateCreated",
        header: "Date Created",
        cellClassName: "font-semibold text-gray-600",
        render: (_v, row) => row.dateCreated || "—",
      },
      {
        key: "actions",
        header: <span className="block text-center">Actions</span>,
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
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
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
                {/* Vertical dropdown — not horizontal */}
                <div
                  className="absolute right-0 top-full z-50 mt-1 flex w-48 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
                  style={{ minWidth: "12rem" }}
                >
                  <button
                    type="button"
                    onClick={() => onViewDetails(row)}
                    className="w-full px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit(row)}
                    className="w-full border-t border-gray-100 px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Edit Request
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewFeedback(row)}
                    className="w-full border-t border-gray-100 px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    View Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditFeedback(row)}
                    className="w-full border-t border-gray-100 px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Edit Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadChangeRequestCSV(row as any);
                      setActiveActionId(null);
                    }}
                    className="w-full border-t border-gray-100 px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Download as CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void downloadChangeRequestPDF(row as any);
                      setActiveActionId(null);
                    }}
                    className="w-full border-t border-gray-100 px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-50"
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
