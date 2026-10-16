"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, Edit2, Trash2, MoreVertical } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useUser } from "@/context/UserContext";
import { getApprovalLevelsAction } from "@/actions/approvalWorkflow/getApprovalWorkflow";
import AddApprovalLevel from "@/components/Approval-Workflow/Modals/CreateApprovalLevel";
import UpdateApprovalLevel from "@/components/Approval-Workflow/Modals/UpdateApprovalLevel";
import { deleteApprovalLevel } from "@/actions/approvalWorkflow/deleteApprovalWorkflow";
import CustomTable2 from "@/components/common/CustomTable2";
import DeleteModal from "@/components/common/DeleteModal";

export interface GroupItem {
  id: string;
  name: string;
  level: number;
}

export interface ApprovalLevelItem {
  id: string;
  approvalLevelType: string;
  groups: GroupItem[];
  isDeleted?: boolean;
}

const LEVEL_TYPE_WORDS = [
  "ONE",
  "TWO",
  "THREE",
  "FOUR",
  "FIVE",
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
];
const LEVEL_TYPE_OPTIONS = [
  ...LEVEL_TYPE_WORDS.map((w) => `${w}_LEVEL`),
  "CUSTOM",
];

/** Read an org id off any record, whatever the API calls it */
const getOrgId = (item: any): string => {
  const id =
    item?.organizationId ??
    item?.organisationId ??
    item?.orgId ??
    item?.organization?.id ??
    "";
  return id ? String(id) : "";
};

export default function ApprovalLevel() {
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  /**
   * True when a record belongs to the logged-in user's organisation.
   * Records that carry no org id are assumed to be already scoped by the API.
   */
  const belongsToOrg = (item: any) => {
    const id = getOrgId(item);
    return !id || id === String(organizationId);
  };

  // Modal states
  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] =
    useState<ApprovalLevelItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] =
    useState<ApprovalLevelItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Row Action Menu State
  const [openMenuRowId, setOpenMenuRowId] = useState<string | null>(null);

  // Pagination + search state
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [levelTypeFilter, setLevelTypeFilter] = useState("");
  const pageSize = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Close dropdown menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".action-menu-container")) {
        setOpenMenuRowId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const {
    data: levelsPage,
    isLoading: isLevelsLoading,
    refetch: refetchLevels,
  } = useQuery({
    queryKey: [
      "approval-levels",
      organizationId,
      currentPage,
      pageSize,
      debouncedSearch,
      levelTypeFilter,
    ],
    queryFn: async () => {
      if (!organizationId) return { items: [], total: 0 };
      const res = await getApprovalLevelsAction({
        organizationId,
        currentPage,
        pageSize,
        search: debouncedSearch || undefined,
        filters: levelTypeFilter ? { levelType: levelTypeFilter } : undefined,
      });
      if (!res.success) {
        if (res.message) toast.error(res.message);
        return { items: [], total: 0 };
      }
      const list = Array.isArray(res.data) ? res.data : [];

      // Only show levels that belong to the logged-in user's organisation
      const scoped = list.filter(
        (level: any) => !level.isDeleted && belongsToOrg(level),
      );

      // Don't count records we filtered out, so pagination matches what's shown
      const removed = list.length - scoped.length;

      return {
        items: scoped,
        total: Math.max(0, (res.total || 0) - removed),
      };
    },
    enabled: !isUserLoading && !!organizationId,
  });

  const rawLevelsData = levelsPage?.items || [];
  const totalItems = levelsPage?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const isLoading = isUserLoading || isLevelsLoading;

  const items: ApprovalLevelItem[] = rawLevelsData.map((level: any) => {
    const groups: GroupItem[] = (
      Array.isArray(level.approvalGroups) ? level.approvalGroups : []
    )
      // Hide deleted groups and groups from other organisations
      .filter((g: any) => !g.isDeleted && belongsToOrg(g))
      .reverse()
      .map((g: any, index: number) => ({
        id: g.id,
        name: g.name || g.groupName || "Unnamed Group",
        level: index + 1,
      }));

    return {
      id: level.id || level._id || "N/A",
      approvalLevelType: level.approvalLevelType || "CUSTOM_LEVEL",
      groups,
    };
  });

  const handleDelete = async () => {
    if (!activeDeleteRow || !organizationId) return;
    setIsDeleting(true);

    try {
      const res = await deleteApprovalLevel({
        id: activeDeleteRow.id,
        organizationId,
      });

      if (res.success) {
        setActiveDeleteRow(null);
        await refetchLevels();
        toast.success(res.message || "Approval level deleted successfully.");
      } else {
        toast.error(res.message || "Failed to delete approval level.");
      }
    } catch (err: any) {
      console.error("Failed to delete approval level:", err);
      toast.error(
        err?.message || "An unexpected error occurred while deleting.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: "id" as const,
      header: "ID",
      render: (_value: any, row: ApprovalLevelItem) => (
        <span
          className="block max-w-25 truncate font-bold text-[var(--pt-text)] select-all"
          title={row.id}
        >
          {row.id}
        </span>
      ),
    },
    {
      key: "approvalLevelType" as const,
      header: "Level Type",
      render: (_value: any, row: ApprovalLevelItem) => (
        <span className="font-semibold text-[var(--pt-text)]">
          {row.approvalLevelType}
        </span>
      ),
    },
    {
      key: "groups" as const,
      header: "Assigned Workflow Groups",
      render: (_value: any, row: ApprovalLevelItem) =>
        row.groups.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {row.groups.map((g) => (
              <div
                key={g.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-2.5 py-1 text-xs font-medium text-[var(--pt-text)]"
              >
                <span>{g.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-[var(--pt-muted)] italic">
            No groups linked
          </span>
        ),
    },
    {
      header: "Actions",
      render: (_value: any, row: ApprovalLevelItem) => {
        const isOpen = openMenuRowId === row.id;

        return (
          <div className="action-menu-container relative inline-block text-left">
            <button
              type="button"
              onClick={() => setOpenMenuRowId(isOpen ? null : row.id)}
              className="cursor-pointer rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-1.5 text-[var(--pt-muted)] transition-all hover:border-[var(--pt-accent)] hover:text-[var(--pt-text)]"
            >
              <MoreVertical size={15} />
            </button>

            {isOpen && (
              <div className="absolute top-full right-0 z-[999] mt-1 w-32 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 text-left shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuRowId(null);
                    setActiveUpdateRow(row);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-xs font-semibold text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
                >
                  <Edit2 size={13} className="text-[var(--pt-muted)]" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuRowId(null);
                    setActiveDeleteRow(row);
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  <Trash2 size={13} className="text-red-500" />
                  Delete
                </button>
              </div>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4">
      {!organizationId && !isUserLoading ? (
        <div className="rounded-xl border border-dashed border-[var(--pt-border)] py-16 text-center text-xs font-medium text-[var(--pt-muted)]">
          No active organization context found. Please confirm environment
          setup.
        </div>
      ) : (
        <CustomTable2<ApprovalLevelItem>
          data={items}
          columns={columns}
          rowKey={(row) => row.id}
          loading={isLoading}
          emptyMessage="No configuration layers assigned yet."
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          toolbar={
            <div className="flex w-full flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
              {/* Search & Filters on the Left */}
              <div className="flex w-full max-w-lg flex-wrap items-center gap-2">
                <div className="flex w-full max-w-xs items-center gap-2 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-3 py-2">
                  <Search
                    size={14}
                    className="shrink-0 text-[var(--pt-muted)]"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search levels or groups..."
                    className="w-full bg-transparent text-xs text-[var(--pt-text)] outline-none placeholder:text-[var(--pt-muted)]"
                  />
                </div>
                <select
                  value={levelTypeFilter}
                  onChange={(e) => {
                    setLevelTypeFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-3 py-2 text-xs text-[var(--pt-text)] focus:ring-1 focus:ring-[var(--pt-accent)] focus:outline-none"
                >
                  <option value="">All Level Types</option>
                  {LEVEL_TYPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              {/* Create Level Button on the Right */}
              <button
                type="button"
                onClick={() => setActiveCreateModal(true)}
                className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-4 py-2 text-xs font-bold text-[var(--pt-btn-primary-text)] shadow-sm transition-all hover:bg-[var(--pt-btn-primary-hover)]"
              >
                <Plus size={14} />
                Create Approval Level
              </button>
            </div>
          }
        />
      )}

      {/* Modals */}
      <Modal
        isOpen={activeCreateModal}
        onClose={() => setActiveCreateModal(false)}
      >
        <AddApprovalLevel
          onSuccessClose={(message?: string) => {
            setActiveCreateModal(false);
            refetchLevels();
            toast.success(message || "Approval level created successfully.");
          }}
        />
      </Modal>

      <Modal
        isOpen={!!activeUpdateRow}
        onClose={() => setActiveUpdateRow(null)}
      >
        {activeUpdateRow && (
          <UpdateApprovalLevel
            levelData={activeUpdateRow}
            onSuccessClose={(message?: string) => {
              setActiveUpdateRow(null);
              refetchLevels();
              toast.success(message || "Approval level updated successfully.");
            }}
          />
        )}
      </Modal>

      <DeleteModal
        isOpen={!!activeDeleteRow}
        title="Confirm Structural Deletion"
        description="Are you sure you want to delete the approval level rule configuration? This step cannot be automatically undone."
        itemName={activeDeleteRow?.approvalLevelType}
        isDeleting={isDeleting}
        onCancel={() => setActiveDeleteRow(null)}
        onConfirm={handleDelete}
        confirmText="Delete Layer"
      />
    </div>
  );
}

function Modal({
  isOpen,
  onClose,
  children,
}: Readonly<{
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}>) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 cursor-pointer text-lg font-bold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
        >
          &times;
        </button>
        <div className="p-1">{children}</div>
      </div>
    </div>
  );
}