"use client";

import React, { ReactNode } from "react";
import Pagination from "@/components/change-request/Pagination";

export interface Column<T> {
  key: keyof T | string;
  header: ReactNode;
  render?: (value: T[keyof T], row: T) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface CustomTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  emptySubtitle?: string;
  showClearFilters?: boolean;
  onClearFilters?: () => void;
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  paginationLoading?: boolean;
}

export default function CustomTable<T>({
  data = [],
  columns,
  rowKey,
  loading = false,
  emptyMessage = "No records found.",
  emptySubtitle,
  showClearFilters,
  onClearFilters,
  toolbar,
  onRowClick,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  paginationLoading = false,
}: CustomTableProps<T>) {
  const safeData = Array.isArray(data) ? data : [];

  return (
    <div className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm">
      {toolbar && (
        <div className="border-b border-[var(--pt-border)] p-4">{toolbar}</div>
      )}

      <div className="overflow-x-auto overflow-y-visible">
        <table className="w-full border-collapse text-left whitespace-nowrap">
          <thead className="sticky top-0 z-10 bg-[var(--pt-surface-hover)]">
            <tr>
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={`border-b border-[var(--pt-border)] px-4 py-3 text-[11px] font-semibold tracking-wide text-[var(--pt-muted)] uppercase sm:px-6 sm:py-4 ${column.headerClassName ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="py-16 text-center text-sm text-[var(--pt-muted)]"
                >
                  Loading...
                </td>
              </tr>
            )}

            {!loading && safeData.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-16 text-center text-sm text-[var(--pt-muted)]"
                >
                  <p className="font-medium text-[var(--pt-text)]">
                    {emptyMessage}
                  </p>
                  {emptySubtitle && (
                    <p className="mt-1 text-xs text-[var(--pt-muted)]">
                      {emptySubtitle}
                    </p>
                  )}
                  {showClearFilters && onClearFilters && (
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="mt-3 text-xs font-semibold text-[var(--pt-accent)] hover:opacity-80"
                    >
                      Clear all filters
                    </button>
                  )}
                </td>
              </tr>
            )}

            {!loading &&
              safeData.map((row) => {
                const id = rowKey(row);
                return (
                  <tr
                    key={id}
                    onClick={() => onRowClick?.(row)}
                    className={`border-b border-[var(--pt-border)] transition-colors even:bg-[var(--pt-surface-hover)] hover:bg-[var(--pt-accent-soft)] ${
                      onRowClick ? "cursor-pointer" : ""
                    }`}
                  >
                    {columns.map((column) => (
                      <td
                        key={String(column.key)}
                        className={`px-4 py-3.5 text-sm text-[var(--pt-text)] sm:px-6 sm:py-4 ${
                          column.key === "actions" ? "overflow-visible" : ""
                        } ${column.cellClassName ?? ""}`}
                      >
                        {column.render
                          ? column.render(row[column.key as keyof T], row)
                          : String(row[column.key as keyof T] ?? "—")}
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {onPageChange && currentPage != null && totalPages != null && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          loading={paginationLoading}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}