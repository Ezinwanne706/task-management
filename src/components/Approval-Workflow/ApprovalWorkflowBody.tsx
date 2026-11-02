"use client";

import React, { useEffect, useState } from "react";
import {
  Copy,
  Check,
  Plus,
  Search,
  Edit2,
  Trash2,
  MoreVertical,
} from "lucide-react";
import { useQuery, useQueries } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  getApprovalGroupsAction,
  getApprovalGroupsUsersAction,
} from "@/actions/approvalWorkflow/getApprovalWorkflow";
import { useUser } from "@/context/UserContext";
import CreateGroup from "@/components/Approval-Workflow/Modals/CreateGroup";
import UpdateGroup from "@/components/Approval-Workflow/Modals/UpdateGroup";
import ApprovalLevel from "@/components/Approval-Workflow/ApprovalLevel";
import { deleteApprovalGroup } from "@/actions/approvalWorkflow/deleteApprovalWorkflow";
import CustomTable2 from "@/components/common/CustomTable2";
import DeleteModal from "@/components/common/DeleteModal";

export interface Member {
  id: string;
  email: string;
  fullName: string;
}

export interface ApprovalGroupItem {
  id: string;
  name: string;
  defaultApproverId: string;
  defaultApproverFullName: string;
  defaultApproverEmail: string;
  organizationId: string;
  members: Member[];
  isDeleted?: boolean;
}

/** Raw group from list API */
interface ApprovalGroupApiRow {
  id?: string;
  name?: string;
  defaultApprovalUserId?: string;
  organizationId?: string;
  organisationId?: string;
  isDeleted?: boolean;
}

/** Users endpoint may return object with approvalGroupUsers or a plain array */
interface ApprovalGroupUsersPayload {
  approvalGroupUsers?: ApprovalGroupUserApi[];
}

interface ApprovalGroupUserApi {
  userId?: string;
  id?: string;
  email?: string;
  isDeleted?: boolean;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

type TabType = "approvalGroup" | "approvalLevel";

const getInitials = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

function extractGroupUsers(data: unknown): ApprovalGroupUserApi[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as ApprovalGroupUserApi[];
  const payload = data as ApprovalGroupUsersPayload;
  if (Array.isArray(payload.approvalGroupUsers)) {
    return payload.approvalGroupUsers;
  }
  return [];
}

export default function ApprovalWorkflowBody() {
  const [activeTab, setActiveTab] = useState<TabType>("approvalGroup");
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] =
    useState<ApprovalGroupItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] =
    useState<ApprovalGroupItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [openMenuRowId, setOpenMenuRowId] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const pageSize = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(".action-menu-container")) {
        setOpenMenuRowId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () =>
      document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const {
    data: groupsPage,
    isLoading: isGroupsQueryLoading,
    refetch: refetchGroups,
  } = useQuery({
    queryKey: [
      "approval-groups",
      organizationId,
      currentPage,
      pageSize,
      debouncedSearch,
    ],
    queryFn: async () => {
      if (!organizationId) return { items: [] as ApprovalGroupApiRow[], total: 0 };
      const res = await getApprovalGroupsAction({
        organizationId,
        currentPage,
        pageSize,
        search: debouncedSearch || undefined,
      });
      if (!res.success) {
        if (res.message) toast.error(res.message);
        return { items: [] as ApprovalGroupApiRow[], total: 0 };
      }
      const list = (Array.isArray(res.data) ? res.data : []) as ApprovalGroupApiRow[];

      return {
        items: list.filter((g) => g.isDeleted !== true),
        total: res.total || 0,
      };
    },
    enabled: !isUserLoading && !!organizationId && activeTab === "approvalGroup",
  });

  const rawGroupsData = groupsPage?.items || [];
  const totalItems = groupsPage?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const groupMembersQueries = useQueries({
    queries: rawGroupsData.map((group) => ({
      queryKey: ["approval-group-members", group.id],
      queryFn: async () => {
        if (!group.id) return [] as ApprovalGroupUserApi[];
        const res = await getApprovalGroupsUsersAction({ id: group.id });
        if (res.success && res.data) {
          return extractGroupUsers(res.data).filter(
            (u) => u.isDeleted !== true,
          );
        }
        return [] as ApprovalGroupUserApi[];
      },
      enabled: !!group.id && activeTab === "approvalGroup",
    })),
  });

  const groups: ApprovalGroupItem[] = rawGroupsData.map((item, index) => {
    const defaultApproverId = item.defaultApprovalUserId || "";
    const rawMembers = groupMembersQueries[index]?.data || [];

    const members: Member[] = (Array.isArray(rawMembers) ? rawMembers : [])
      .filter((m) => m.isDeleted !== true)
      .map((m) => {
        const memberId = m.userId || m.id || "";
        const userObj = m.user;

        const fullName = userObj
          ? `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim()
          : "Unknown Member";

        return {
          id: memberId,
          email: userObj?.email || m.email || "N/A",
          fullName: fullName || "Unknown Member",
        };
      });

    const defaultApproverMember = members.find(
      (m) => m.id === defaultApproverId,
    );

    return {
      id: item.id || "",
      name: item.name || "Unnamed Group",
      defaultApproverId,
      defaultApproverFullName:
        defaultApproverMember?.fullName ||
        (defaultApproverId ? "Not in Group Members" : "Unassigned"),
      defaultApproverEmail: defaultApproverMember?.email || "N/A",
      organizationId:
        item.organizationId ||
        item.organisationId ||
        organizationId ||
        "",
      members,
    };
  });

  const isMembersLoading = groupMembersQueries.some((q) => q.isLoading);
  const isGlobalLoading =
    isUserLoading ||
    (isGroupsQueryLoading && activeTab === "approvalGroup") ||
    isMembersLoading;

  const handleCopy = (email: string, id: string) => {
    if (!email || email === "N/A") return;
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    toast.success("Email copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteGroup = async () => {
    if (!activeDeleteRow) return;
    setIsDeleting(true);
    try {
      const res = await deleteApprovalGroup({
        id: activeDeleteRow.id,
        organizationId: activeDeleteRow.organizationId,
      });

      if (res.success) {
        toast.success(
          res.message || "Approval group deleted successfully.",
        );
        setActiveDeleteRow(null);
        refetchGroups();
      } else {
        toast.error(res.message || "Failed to delete approval group.");
      }
    } catch (error: unknown) {
      console.error("Delete group error:", error);
      toast.error("An unexpected error occurred while deleting.");
    } finally {
      setIsDeleting(false);
    }
  };

  const columns = [
    {
      key: "id" as const,
      header: "ID",
      render: (_value: unknown, row: ApprovalGroupItem) => (
        <span
          className="block max-w-[100px] truncate font-bold text-[var(--pt-text)] select-all"
          title={row.id}
        >
          {row.id}
        </span>
      ),
    },
    {
      key: "name" as const,
      header: "Group Name",
      render: (_value: unknown, row: ApprovalGroupItem) => (
        <span className="font-semibold text-[var(--pt-text)]">
          {row.name}
        </span>
      ),
    },
    {
      key: "defaultApproverFullName" as const,
      header: "Default Approver",
      render: (_value: unknown, row: ApprovalGroupItem) => (
        <span className="font-semibold text-[var(--pt-muted)] select-all">
          {row.defaultApproverFullName}
        </span>
      ),
    },
    {
      key: "defaultApproverEmail" as const,
      header: "Default Approver Email",
      render: (_value: unknown, row: ApprovalGroupItem) => (
        <div className="flex items-center gap-2">
          <span className="truncate" title={row.defaultApproverEmail}>
            {row.defaultApproverEmail}
          </span>
          {row.defaultApproverEmail !== "N/A" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(row.defaultApproverEmail, row.id);
              }}
              className={`shrink-0 cursor-pointer rounded-lg border p-1.5 transition-all ${
                copiedId === row.id
                  ? "border-[var(--pt-btn-primary)] bg-[var(--pt-btn-primary)] text-[var(--pt-btn-primary-text)]"
                  : "border-[var(--pt-border)] bg-[var(--pt-surface)] text-[var(--pt-muted)] hover:border-[var(--pt-accent)] hover:text-[var(--pt-text)]"
              }`}
            >
              {copiedId === row.id ? (
                <Check size={12} />
              ) : (
                <Copy size={12} />
              )}
            </button>
          )}
        </div>
      ),
    },
    {
      header: "Group Members",
      render: (_value: unknown, row: ApprovalGroupItem) =>
        row.members.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {row.members.map((m) => (
              <div
                key={m.id}
                title={`${m.fullName}${m.email && m.email !== "N/A" ? ` (${m.email})` : ""}`}
                className="flex h-7 w-7 shrink-0 cursor-default items-center justify-center rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[10px] font-bold text-[var(--pt-muted)]"
              >
                {getInitials(m.fullName)}
              </div>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-[var(--pt-muted)] italic">
            No registered members
          </span>
        ),
    },
    {
      header: "Actions",
      render: (_value: unknown, row: ApprovalGroupItem) => {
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
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--pt-text)]">
            {activeTab === "approvalGroup"
              ? "Approval Groups"
              : "Approval Levels"}
          </h1>
          <p className="mt-0.5 text-xs text-[var(--pt-muted)]">
            {activeTab === "approvalGroup"
              ? "Manage workflow member configurations and fallback approvers."
              : "Configure hierarchy approval levels and sequence parameters."}
          </p>
        </div>

        <div className="flex w-fit shrink-0 self-start rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-1 sm:self-auto">
          {(["approvalGroup", "approvalLevel"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-bold capitalize transition-all ${
                activeTab === tab
                  ? "bg-[var(--pt-btn-primary)] text-[var(--pt-btn-primary-text)] shadow-sm"
                  : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              }`}
            >
              {tab === "approvalGroup"
                ? "Approval Groups"
                : "Approval Levels"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "approvalGroup" &&
        (!organizationId && !isUserLoading ? (
          <div className="rounded-xl border border-dashed border-[var(--pt-border)] py-16 text-center text-xs font-medium text-[var(--pt-muted)]">
            No active organization context found.
          </div>
        ) : (
          <CustomTable2<ApprovalGroupItem>
            data={groups}
            columns={columns}
            rowKey={(row) => row.id}
            loading={isGlobalLoading}
            emptyMessage="No system approval groups defined for your organization."
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            toolbar={
              <div className="flex w-full items-center justify-between gap-4">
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
                    placeholder="Search groups..."
                    className="w-full bg-transparent text-xs text-[var(--pt-text)] outline-none placeholder:text-[var(--pt-muted)]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCreateModal(true)}
                  className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-4 py-2 text-xs font-bold text-[var(--pt-btn-primary-text)] shadow-sm transition-all hover:bg-[var(--pt-btn-primary-hover)]"
                >
                  <Plus size={14} />
                  Create Group
                </button>
              </div>
            }
          />
        ))}

      {activeTab === "approvalLevel" && <ApprovalLevel />}

      <Modal
        isOpen={activeCreateModal}
        onClose={() => setActiveCreateModal(false)}
      >
        <CreateGroup
          onSuccessClose={() => {
            setActiveCreateModal(false);
            refetchGroups();
          }}
        />
      </Modal>

      <Modal
        isOpen={!!activeUpdateRow}
        onClose={() => setActiveUpdateRow(null)}
      >
        {activeUpdateRow && (
          <UpdateGroup
            groupData={activeUpdateRow}
            onSuccessClose={() => {
              setActiveUpdateRow(null);
              refetchGroups();
            }}
          />
        )}
      </Modal>

      <DeleteModal
        isOpen={!!activeDeleteRow}
        title="Confirm Deletion"
        description="Are you sure you want to completely erase this workflow configuration group?"
        itemName={activeDeleteRow?.name}
        isDeleting={isDeleting}
        onCancel={() => setActiveDeleteRow(null)}
        onConfirm={handleDeleteGroup}
        confirmText="Delete Group"
      />
    </div>
  );
}

function Modal({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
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