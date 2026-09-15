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
    <div className="w-full border border-gray-200 bg-white shadow-sm rounded-lg overflow-hidden">
      {toolbar && <div className="border-b border-gray-200 p-4">{toolbar}</div>}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-gray-100 sticky top-0 z-10">
            <tr>
              {columns.map((column, idx) => (
                <th
                  key={column.key ? String(column.key) : `col-${idx}`}
                  className={`px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-600 border-b border-gray-200 ${column.headerClassName ?? ""}`}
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
                  className="px-6 py-16 text-center text-sm text-gray-500"
                >
                  Loading...
                </td>
              </tr>
            )}

            {!loading && safeData.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-16 text-center text-sm text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}

            {!loading &&
              safeData.map((row, index) => {
                // Prefer caller key; always append index so duplicates never collide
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
                      border-b border-gray-100
                      transition-colors
                      ${index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                      hover:bg-gray-100
                      ${onRowClick ? "cursor-pointer" : ""}
                    `}
                  >
                    {columns.map((column, idx) => (
                      <td
                        key={column.key ? String(column.key) : `cell-${idx}`}
                        className={`px-6 py-4 text-sm text-gray-700 ${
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
        <div className="border-t border-gray-200">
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
