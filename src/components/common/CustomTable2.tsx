"use client";

import React, { ReactNode } from "react";
import Pagination from "./Pagination";

export interface Column<T> {
  key?: keyof T | string;
  header: ReactNode;
  render?: (value: any, row: T) => ReactNode;
  headerClassName?: string;
  cellClassName?: string;
}

interface CustomTable2Props<T> {
  data: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  toolbar?: ReactNode;
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
}

export default function CustomTable2<T>({
  data = [] as T[],
  columns,
  rowKey,
  loading = false,
  emptyMessage = "No records found.",
  toolbar,
  onRowClick,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: CustomTable2Props<T>) {
  const safeData = Array.isArray(data) ? data : [];

  return (
    <div className="w-full overflow-hidden rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm">
      {toolbar && (
        <div className="border-b border-[var(--pt-border)] p-4">{toolbar}</div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-[var(--pt-surface-hover)]">
            <tr>
              {columns.map((column, idx) => (
                <th
                  key={column.key ? String(column.key) : `col-${idx}`}
                  className={`border-b border-[var(--pt-border)] px-6 py-4 text-xs font-semibold tracking-wide text-[var(--pt-muted)] uppercase ${column.headerClassName ?? ""}`}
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
                  className="px-6 py-16 text-center text-sm text-[var(--pt-muted)]"
                >
                  Loading...
                </td>
              </tr>
            )}

            {!loading && safeData.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-16 text-center text-sm text-[var(--pt-muted)]"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}

            {!loading &&
              safeData.map((row, index) => {
                const base = rowKey(row);
                const uniqueKey =
                  base != null && String(base).trim() !== ""
                    ? `${String(base)}__${index}`
                    : `row-${index}`;

                return (
                  <tr
                    key={uniqueKey}
                    onClick={() => onRowClick?.(row)}
                    className={`
                      border-b border-[var(--pt-border)]
                      transition-colors
                      ${index % 2 === 0 ? "bg-[var(--pt-surface)]" : "bg-[var(--pt-surface-hover)]"}
                      hover:bg-[var(--pt-accent-soft)]
                      ${onRowClick ? "cursor-pointer" : ""}
                    `}
                  >
                    {columns.map((column, idx) => (
                      <td
                        key={column.key ? String(column.key) : `cell-${idx}`}
                        className={`px-6 py-4 text-sm text-[var(--pt-text)] ${
                          column.cellClassName ?? ""
                        }`}
                      >
                        {column.render
                          ? column.render(
                              column.key
                                ? row[column.key as keyof T]
                                : undefined,
                              row,
                            )
                          : column.key
                            ? String(row[column.key as keyof T] ?? "—")
                            : "—"}
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {onPageChange && currentPage && totalPages && (
        <div className="border-t border-[var(--pt-border)]">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}