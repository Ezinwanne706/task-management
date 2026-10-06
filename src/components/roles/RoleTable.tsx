// src/components/roles/RoleTable.tsx
"use client";

import React, { useMemo } from "react";
import { Edit3, Trash2, Loader2, Search, X, Plus } from "lucide-react";
import { Role } from "./types";
import CustomTable, {
  type Column,
} from "@/components/change-request/CustomTable";

interface RoleTableProps {
  roles: Role[];
  filteredRoles: Role[];
  loading: boolean;
  searchQuery: string;
  isSearchOpen: boolean;
  deletingRoleId: string | null;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onSearchChange: (query: string) => void;
  onClearSearch: () => void;
  onOpenSearch: () => void;
  onCloseSearch: () => void;
  onEdit: (role: Role) => void;
  onDelete: (e: React.MouseEvent, roleId: string, roleName: string) => void;
  onCreateNew: () => void;
  onPageChange: (page: number) => void;
}

export const RoleTable: React.FC<RoleTableProps> = ({
  filteredRoles,
  loading,
  searchQuery,
  isSearchOpen,
  deletingRoleId,
  currentPage,
  totalItems,
  pageSize,
  onSearchChange,
  onClearSearch,
  onOpenSearch,
  onCloseSearch,
  onEdit,
  onDelete,
  onCreateNew,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1);

  const columns: Column<Role>[] = useMemo(
    () => [
      {
        key: "name",
        header: "Role Name",
        cellClassName: "text-sm font-semibold text-[var(--pt-text)]",
        render: (_v, row) => row.name || "—",
      },
      {
        key: "createdAt",
        header: "Created At",
        cellClassName: "text-xs text-[var(--pt-muted)] sm:text-sm",
        render: (_v, row) =>
          row.createdAt
            ? new Date(row.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "N/A",
      },
      {
        key: "status",
        header: "Status",
        render: (_v, row) => {
          const status = row.status || "ACTIVE";
          const isActive =
            status.toLowerCase() === "active" || status === "SUCCESSFUL";
          return (
            <span
              className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
                isActive
                  ? "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400"
                  : "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
              }`}
            >
              {status}
            </span>
          );
        },
      },
      {
        key: "actions",
        header: <span className="block text-right">Actions</span>,
        headerClassName: "text-right",
        cellClassName: "text-right",
        render: (_v, row) => (
          <div
            className="flex justify-end gap-1 sm:gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onEdit(row)}
              className="rounded-lg p-2 text-[var(--pt-muted)] transition-all hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
              aria-label="Edit role"
            >
              <Edit3 size={16} />
            </button>
            <button
              type="button"
              onClick={(e) => onDelete(e, row.id, row.name)}
              disabled={deletingRoleId === row.id}
              className="rounded-lg p-2 text-[var(--pt-muted)] transition-all hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40"
              aria-label="Delete role"
            >
              {deletingRoleId === row.id ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Trash2 size={16} />
              )}
            </button>
          </div>
        ),
      },
    ],
    [deletingRoleId, onEdit, onDelete],
  );

  const emptyMessage = searchQuery
    ? `No roles found matching “${searchQuery}”`
    : "No roles found. Click “Create New Role” to add one.";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--pt-text)] sm:text-3xl">
            Roles
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--pt-muted)] sm:text-sm">
            Overview of created organizational roles.
          </p>
        </div>

        <div className="flex w-full items-center gap-3 sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            {isSearchOpen ? (
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)]"
                  />
                  <input
                    type="text"
                    placeholder="Search roles..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2 pl-10 pr-8 text-sm text-[var(--pt-text)] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[var(--pt-accent)] sm:w-56"
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={onClearSearch}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onCloseSearch}
                  className="text-sm text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenSearch}
                className="flex items-center gap-2 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2 text-sm font-medium text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
              >
                <Search size={16} /> Filter
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onCreateNew}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--pt-text)] px-4 py-2 text-sm font-semibold text-[var(--pt-bg)] shadow-sm transition-all hover:opacity-90 active:scale-95 sm:px-5"
          >
            <Plus size={16} /> Create New Role
          </button>
        </div>
      </div>

      {searchQuery && (
        <div className="mb-4 text-sm text-[var(--pt-muted)]">
          Found {filteredRoles.length} role
          {filteredRoles.length !== 1 ? "s" : ""} matching “{searchQuery}”
        </div>
      )}

      <CustomTable<Role>
        data={filteredRoles}
        columns={columns}
        rowKey={(row) => row.id}
        loading={loading}
        emptyMessage={emptyMessage}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={onPageChange}
        paginationLoading={loading}
      />

      <div className="mt-4 px-2 text-xs text-[var(--pt-muted)]">
        Total roles: {totalItems}
        {searchQuery && filteredRoles.length !== totalItems && (
          <span> (filtered from {totalItems} total)</span>
        )}
      </div>
    </div>
  );
};
