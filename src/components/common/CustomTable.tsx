"use client";

import React, { ReactNode, useState } from "react";
import { ChevronLeft, ChevronRight, MoreVertical, Pencil, Trash2 } from "lucide-react";

export interface Column<T> {
    key: string;
    header: ReactNode;
    render?: (value: T[keyof T], row: T) => ReactNode;
    headerClassName?: string;
    cellClassName?: string;
}

interface CustomTableProps<T> {
    data: T[];
    columns: Column<T>[];
    rowKey: (row: T) => string;
    selectedIds?: Set<string>;
    // --- Pagination Props ---
    currentPage?: number;
    hasNextPage?: boolean;
    onPageChange?: (newPage: number) => void;
    // --- Built-in row actions (adds a trailing "..." Edit/Delete column automatically) ---
    onEdit?: (row: T) => void;
    onDelete?: (row: T) => void;
    editLabel?: string;
    deleteLabel?: string;
}

export default function CustomTable<T>({
    data,
    columns,
    rowKey,
    selectedIds = new Set(),
    currentPage,
    hasNextPage,
    onPageChange,
    onEdit,
    onDelete,
    editLabel = "Edit",
    deleteLabel = "Delete",
}: CustomTableProps<T>) {
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const hasRowActions = !!(onEdit || onDelete);

    const effectiveColumns: Column<T>[] = hasRowActions
        ? [
              ...columns,
              {
                  key: "__actions__",
                  header: "Actions",
                  headerClassName: "text-center w-20",
                  cellClassName: "text-center",
                  render: (_value, row) => {
                      const id = rowKey(row);
                      const isOpen = openMenuId === id;

                      return (
                          <div className="flex items-center justify-center">
                              <div className="relative inline-block text-left">
                                  <button
                                      type="button"
                                      onClick={() => setOpenMenuId(isOpen ? null : id)}
                                      className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-900"
                                  >
                                      <MoreVertical size={18} strokeWidth={2.5} />
                                  </button>

                                  {isOpen && (
                                      <>
                                          <div
                                              className="fixed inset-0 z-40"
                                              onClick={() => setOpenMenuId(null)}
                                          />
                                          <div className="absolute right-0 top-10 w-40 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                                              {onEdit && (
                                                  <button
                                                      type="button"
                                                      onClick={() => {
                                                          setOpenMenuId(null);
                                                          onEdit(row);
                                                      }}
                                                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                                                  >
                                                      <Pencil size={14} className="text-gray-400" /> {editLabel}
                                                  </button>
                                              )}
                                              {onDelete && (
                                                  <button
                                                      type="button"
                                                      onClick={() => {
                                                          setOpenMenuId(null);
                                                          onDelete(row);
                                                      }}
                                                      className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                                                  >
                                                      <Trash2 size={14} /> {deleteLabel}
                                                  </button>
                                              )}
                                          </div>
                                      </>
                                  )}
                              </div>
                          </div>
                      );
                  },
              },
          ]
        : columns;

    return (
        <div className="w-full max-w-full min-w-0 rounded-3xl border border-gray-100 bg-white flex flex-col">
            <div className="overflow-x-auto w-full min-w-0">
                <table className="w-full text-left border-collapse whitespace-nowrap min-w-max">
                    <thead>
                        <tr className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.1em]">
                            {effectiveColumns.map((col, index) => (
                                <th
                                    key={col.key || index}
                                    className={`px-6 md:px-10 py-5 border-b border-gray-100 ${col.headerClassName || ""}`}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {data?.map((row) => {
                            const id = rowKey(row);
                            const isSelected = selectedIds.has(id);

                            return (
                                <tr
                                    key={id}
                                    className={`hover:bg-gray-50/60 transition-colors ${isSelected ? "bg-gray-50/60" : ""}`}
                                >
                                    {effectiveColumns.map((col, colIndex) => (
                                        <td
                                            key={col.key || colIndex}
                                            className={`px-6 md:px-10 py-6 text-sm text-gray-700 ${col.cellClassName || ""}`}
                                        >
                                            {col.render
                                                ? col.render(row[col.key as keyof T], row)
                                                : String(row[col.key as keyof T] ?? "")}
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* --- Pagination Footer --- */}
            {onPageChange && currentPage !== undefined && (
                <div className="flex items-center justify-between px-6 md:px-10 py-5 border-t border-gray-100 bg-white rounded-b-3xl">
                    <span className="text-[13px] text-gray-400 font-medium">
                        Page {currentPage}
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-100 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={!hasNextPage}
                            className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-100 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}