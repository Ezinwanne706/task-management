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
  "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN",
];
const LEVEL_TYPE_OPTIONS = [...LEVEL_TYPE_WORDS.map((w) => `${w}_LEVEL`), "CUSTOM"];

export default function ApprovalLevel() {
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  // Modal states
  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalLevelItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalLevelItem | null>(null);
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
    queryKey: ["approval-levels", organizationId, currentPage, pageSize, debouncedSearch, levelTypeFilter],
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

      return {
        items: list.filter((level: any) => !level.isDeleted), // ✅ Filter deleted levels
        total: res.total || 0,
      };
    },
    enabled: !isUserLoading && !!organizationId,
  });

  const rawLevelsData = levelsPage?.items || [];
  const totalItems = levelsPage?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const isLoading = isUserLoading || isLevelsLoading;

  const items: ApprovalLevelItem[] = rawLevelsData.map((level: any) => {
    const groups: GroupItem[] = (Array.isArray(level.approvalGroups) ? level.approvalGroups : [])
      .filter((g: any) => !g.isDeleted) // ✅ Filter out deleted groups
      .reverse() // Reverse to display in order added (oldest/first added = Level 1)
      .map((g: any, index: number) => ({
        id: g.id,
        name: g.name || g.groupName || "Unnamed Group",
        level: index + 1, // Level from 1 to N based on position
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
      toast.error(err?.message || "An unexpected error occurred while deleting.");
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: "id" as const,
      header: "ID",
      render: (_value: any, row: ApprovalLevelItem) => (
        <span className="select-all max-w-25 truncate block font-bold text-gray-900" title={row.id}>
          {row.id}
        </span>
      ),
    },
    {
      key: "approvalLevelType" as const,
      header: "Level Type",
      render: (_value: any, row: ApprovalLevelItem) => (
        <span className="font-semibold text-gray-700">{row.approvalLevelType}</span>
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
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-50 text-gray-700 border border-gray-200 rounded-lg font-medium text-xs"
              >
                <span>{g.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-gray-400 italic text-[11px]">No groups linked</span>
        ),
    },
    {
      header: "Actions",
      render: (_value: any, row: ApprovalLevelItem) => {
        const isOpen = openMenuRowId === row.id;

        return (
          <div className="relative inline-block text-left action-menu-container">
            <button
              type="button"
              onClick={() => setOpenMenuRowId(isOpen ? null : row.id)}
              className="p-1.5 rounded-lg border border-gray-200 hover:border-gray-300 text-gray-500 hover:text-black bg-white transition-all cursor-pointer"
            >
              <MoreVertical size={15} />
            </button>

            {isOpen && (
              <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-xl shadow-xl border border-gray-200 z-[999] py-1 text-left">
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuRowId(null);
                    setActiveUpdateRow(row);
                  }}
                  className="w-full px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Edit2 size={13} className="text-gray-500" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenuRowId(null);
                    setActiveDeleteRow(row);
                  }}
                  className="w-full px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer"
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
    <div className="w-full max-w-6xl mx-auto space-y-4">
      {!organizationId && !isUserLoading ? (
        <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 text-gray-500 text-xs font-medium">
          No active organization context found. Please confirm environment setup.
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
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 w-full">
              {/* Search & Filters on the Left */}
              <div className="flex flex-wrap items-center gap-2 w-full max-w-lg">
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-full max-w-xs">
                  <Search size={14} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search levels or groups..."
                    className="bg-transparent text-xs outline-none w-full text-gray-800 placeholder-gray-400"
                  />
                </div>
                <select
                  value={levelTypeFilter}
                  onChange={(e) => {
                    setLevelTypeFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-300"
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
                className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm shrink-0 cursor-pointer"
              >
                <Plus size={14} />
                Create Approval Level
              </button>
            </div>
          }
        />
      )}

      {/* Modals */}
      <Modal isOpen={activeCreateModal} onClose={() => setActiveCreateModal(false)}>
        <AddApprovalLevel
          onSuccessClose={(message?: string) => {
            setActiveCreateModal(false);
            refetchLevels();
            toast.success(message || "Approval level created successfully.");
          }}
        />
      </Modal>

      <Modal isOpen={!!activeUpdateRow} onClose={() => setActiveUpdateRow(null)}>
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
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold z-10 cursor-pointer"
        >
          &times;
        </button>
        <div className="p-1">{children}</div>
      </div>
    </div>
  );
}