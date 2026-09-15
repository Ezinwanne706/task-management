"use client";

import React, { useEffect, useState } from "react";
import { Copy, Check, Plus, Search, Edit2, Trash2, MoreVertical } from "lucide-react";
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

type TabType = "approvalGroup" | "approvalLevel";

const getInitials = (fullName: string) => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function ApprovalWorkflowBody() {
  const [activeTab, setActiveTab] = useState<TabType>("approvalGroup");
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalGroupItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalGroupItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Action Menu Dropdown State
  const [openMenuRowId, setOpenMenuRowId] = useState<string | null>(null);

  // Pagination + search state
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const pageSize = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Dismiss dropdown menu on click outside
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

  // 1. Fetch approval groups (paginated, searchable)
  const {
    data: groupsPage,
    isLoading: isGroupsQueryLoading,
    refetch: refetchGroups
  } = useQuery({
    queryKey: ["approval-groups", organizationId, currentPage, pageSize, debouncedSearch],
    queryFn: async () => {
      if (!organizationId) return { items: [], total: 0 };
      const res = await getApprovalGroupsAction({
        organizationId,
        currentPage,
        pageSize,
        search: debouncedSearch || undefined,
      });
      if (!res.success) {
        if (res.message) toast.error(res.message);
        return { items: [], total: 0 };
      }
      const list = Array.isArray(res.data) ? res.data : [];

      return {
        items: list.filter((g: any) => g.isDeleted !== true),
        total: res.total || 0,
      };
    },
    enabled: !isUserLoading && !!organizationId && activeTab === "approvalGroup",
  });

  const rawGroupsData = groupsPage?.items || [];
  const totalItems = groupsPage?.total || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  // 2. Fetch members for each group on the current page
  const groupMembersQueries = useQueries({
    queries: rawGroupsData.map((group: any) => ({
      queryKey: ["approval-group-members", group.id],
      queryFn: async () => {
        const res = await getApprovalGroupsUsersAction({ id: group.id });
        if (res.success && res.data) {
          const rawUsers = res.data?.approvalGroupUsers || (Array.isArray(res.data) ? res.data : []);

          return Array.isArray(rawUsers)
            ? rawUsers.filter((u: any) => u.isDeleted !== true)
            : [];
        }
        return [];
      },
      enabled: !!group.id && activeTab === "approvalGroup",
    })),
  });

  const groups: ApprovalGroupItem[] = rawGroupsData.map((item: any, index: number) => {
    const defaultApproverId = item.defaultApprovalUserId || "";
    const rawMembers = groupMembersQueries[index]?.data || [];

    // Map members list
    const members: Member[] = (Array.isArray(rawMembers) ? rawMembers : [])
      .filter((m: any) => m.isDeleted !== true)
      .map((m: any) => {
        const memberId = m.userId || m.id || "";
        const userObj = m.user;

        const fullName = userObj
          ? `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim()
          : "Unknown Member";

        return {
          id: memberId,
          email: userObj?.email || m.email || "N/A",
          fullName: fullName || "Unknown Member"
        };
      });

    const defaultApproverMember = members.find((m) => m.id === defaultApproverId);

    return {
      id: item.id || "",
      name: item.name || "Unnamed Group",
      defaultApproverId,
      defaultApproverFullName: defaultApproverMember?.fullName || (defaultApproverId ? "Not in Group Members" : "Unassigned"),
      defaultApproverEmail: defaultApproverMember?.email || "N/A",
      organizationId: item.organizationId || item.organisationId || organizationId || "",
      members,
    };
  });

  const isMembersLoading = groupMembersQueries.some(q => q.isLoading);
  const isGlobalLoading = isUserLoading || (isGroupsQueryLoading && activeTab === "approvalGroup") || isMembersLoading;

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
        toast.success(res.message || "Approval group deleted successfully.");
        setActiveDeleteRow(null);
        refetchGroups();
      } else {
        toast.error(res.message || "Failed to delete approval group.");
      }
    } catch (error: any) {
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
      render: (_value: any, row: ApprovalGroupItem) => (
        <span className="select-all max-w-[100px] truncate block font-bold text-gray-900" title={row.id}>
          {row.id}
        </span>
      ),
    },
    {
      key: "name" as const,
      header: "Group Name",
      render: (_value: any, row: ApprovalGroupItem) => (
        <span className="font-semibold text-gray-800">{row.name}</span>
      ),
    },
    {
      key: "defaultApproverFullName" as const,
      header: "Default Approver",
      render: (_value: any, row: ApprovalGroupItem) => (
        <span className="font-semibold text-gray-600 select-all">{row.defaultApproverFullName}</span>
      ),
    },
    {
      key: "defaultApproverEmail" as const,
      header: "Default Approver Email",
      render: (_value: any, row: ApprovalGroupItem) => (
        <div className="flex items-center gap-2">
          <span className="truncate" title={row.defaultApproverEmail}>{row.defaultApproverEmail}</span>
          {row.defaultApproverEmail !== "N/A" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(row.defaultApproverEmail, row.id);
              }}
              className={`p-1.5 rounded-lg border transition-all shrink-0 cursor-pointer ${
                copiedId === row.id
                  ? "bg-black border-black text-white"
                  : "bg-white border-gray-200 text-gray-400 hover:text-black hover:border-gray-300"
              }`}
            >
              {copiedId === row.id ? <Check size={12} /> : <Copy size={12} />}
            </button>
          )}
        </div>
      ),
    },
    {
      header: "Group Members",
      render: (_value: any, row: ApprovalGroupItem) =>
        row.members.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {row.members.map((m) => (
              <div
                key={m.id}
                title={`${m.fullName}${m.email && m.email !== "N/A" ? ` (${m.email})` : ""}`}
                className="w-7 h-7 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-600 shrink-0 cursor-default"
              >
                {getInitials(m.fullName)}
              </div>
            ))}
          </div>
        ) : (
          <span className="text-gray-400 italic text-[11px]">No registered members</span>
        ),
    },
    {
      header: "Actions",
      render: (_value: any, row: ApprovalGroupItem) => {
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
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* HEADER SECTION: Dynamic Title on the Left, Tab Switcher on the Right */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            {activeTab === "approvalGroup" ? "Approval Groups" : "Approval Levels"}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {activeTab === "approvalGroup"
              ? "Manage workflow member configurations and fallback approvers."
              : "Configure hierarchy approval levels and sequence parameters."}
          </p>
        </div>

        {/* Tab Switcher aligned to the right */}
        <div className="flex border border-gray-200 w-fit p-1 bg-gray-50 rounded-xl shrink-0 self-start sm:self-auto">
          {(["approvalGroup", "approvalLevel"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all capitalize cursor-pointer ${
                activeTab === tab ? "bg-black text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
              }`}
            >
              {tab === "approvalGroup" ? "Approval Groups" : "Approval Levels"}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "approvalGroup" && (
        !organizationId && !isUserLoading ? (
          <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 text-gray-500 text-xs font-medium">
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
              <div className="flex items-center justify-between w-full gap-4">
                {/* Search Bar on the Left */}
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-full max-w-xs">
                  <Search size={14} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search groups..."
                    className="bg-transparent text-xs outline-none w-full text-gray-800 placeholder-gray-400"
                  />
                </div>

                {/* Create Action Button on the Right (Within Toolbar) */}
                <button
                  type="button"
                  onClick={() => setActiveCreateModal(true)}
                  className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm shrink-0 cursor-pointer"
                >
                  <Plus size={14} />
                  Create Group
                </button>
              </div>
            }
          />
        )
      )}

      {activeTab === "approvalLevel" && <ApprovalLevel />}

      <Modal isOpen={activeCreateModal} onClose={() => setActiveCreateModal(false)}>
        <CreateGroup onSuccessClose={() => { setActiveCreateModal(false); refetchGroups(); }} />
      </Modal>

      <Modal isOpen={!!activeUpdateRow} onClose={() => setActiveUpdateRow(null)}>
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
  children
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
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