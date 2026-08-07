"use client";

import React, { useEffect, useState } from "react";
import { Copy, Check, Loader2, Plus, Users } from "lucide-react";
import { useQuery, useQueries } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  getApprovalGroupsAction,
  getApprovalGroupsUsersAction,
} from "@/actions/approvalWorkflow/getApprovalWorkflow";
import { useUser } from "@/context/UserContext";
import CreateGroup from "./Modals/CreateGroup";
import UpdateGroup from "./Modals/UpdateGroup";
import ApprovalLevel from "./ApprovalLevel";
import { deleteApprovalGroup } from "@/actions/approvalWorkflow/deleteApprovalWorkflow";
import TablePage from "../common/TablePage";
import { Column } from "../common/CustomTable";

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
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pagination + search state
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const pageSize = 10;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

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

  const columns: Column<ApprovalGroupItem>[] = [
    {
      key: "id",
      header: "ID",
      headerClassName: "w-24",
      cellClassName: "font-bold text-gray-900",
      render: (_value, row) => (
        <span className="select-all max-w-[100px] truncate block" title={row.id}>
          {row.id}
        </span>
      ),
    },
    {
      key: "name",
      header: "Group Name",
      headerClassName: "w-44",
      cellClassName: "font-semibold text-gray-800",
    },
    {
      key: "defaultApproverFullName",
      header: "Default Approver",
      headerClassName: "w-44",
      cellClassName: "font-semibold text-gray-600 select-all",
    },
    {
      key: "defaultApproverEmail",
      header: "Default Approver Email",
      headerClassName: "w-52",
      cellClassName: "min-w-[220px]",
      render: (_value, row) => (
        <div className="flex items-center gap-2">
          <span className="truncate" title={row.defaultApproverEmail}>{row.defaultApproverEmail}</span>
          {row.defaultApproverEmail !== "N/A" && (
            <button
              type="button"
              onClick={() => handleCopy(row.defaultApproverEmail, row.id)}
              className={`p-1.5 rounded-lg border transition-all shrink-0 ${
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
      key: "members",
      header: "Group Members",
      render: (_value, row) =>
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
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex border border-gray-200 w-fit p-1 bg-gray-50 rounded-xl">
        {(["approvalGroup", "approvalLevel"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all capitalize ${
              activeTab === tab ? "bg-black text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            {tab === "approvalGroup" ? "Approval Groups" : "Approval Levels"}
          </button>
        ))}
      </div>

      {activeTab === "approvalGroup" && (
        !organizationId && !isUserLoading ? (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approval Groups</h1>
              <p className="text-xs text-gray-500 mt-0.5">Manage workflow member configurations and fallback approvers.</p>
            </div>
            <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 text-gray-500 text-xs font-medium">
              No active organization context found.
            </div>
          </div>
        ) : (
          <TablePage<ApprovalGroupItem>
            title="Approval Groups"
            description="Manage workflow member configurations and fallback approvers."
            data={groups}
            columns={columns}
            rowKey={(row) => row.id}
            isLoading={isGlobalLoading}
            loadingText="Loading approval groups..."
            searchable
            searchPlaceholder="Search groups..."
            onSearch={(query) => { setSearchTerm(query); setCurrentPage(1); }}
            emptyTitle="No system approval groups defined for your organization."
            emptyDescription=""
            emptyIcon={<Users size={24} className="text-gray-300" />}
            primaryAction={{
              label: "Create Group",
              icon: <Plus size={14} />,
              onClick: () => setActiveCreateModal(true),
            }}
            onEdit={(row) => setActiveUpdateRow(row)}
            onDelete={(row) => setActiveDeleteRow(row)}
            currentPage={currentPage}
            hasNextPage={currentPage < totalPages}
            onPageChange={setCurrentPage}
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
        row={activeDeleteRow}
        onClose={() => setActiveDeleteRow(null)}
        onSuccess={() => { setActiveDeleteRow(null); refetchGroups(); }}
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
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold z-10"
        >
          &times;
        </button>
        <div className="p-1">{children}</div>
      </div>
    </div>
  );
}

function DeleteModal({
  row,
  onClose,
  onSuccess
}: {
  row: ApprovalGroupItem | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [isPending, setIsPending] = useState(false);
  if (!row) return null;

  const handleDelete = async () => {
    setIsPending(true);
    try {
      const res = await deleteApprovalGroup({
        id: row.id,
        organizationId: row.organizationId,
      });

      if (res.success) {
        toast.success(res.message || "Approval group deleted successfully.");
        onSuccess();
      } else {
        toast.error(res.message || "Failed to delete approval group.");
      }
    } catch (error: any) {
      console.error("Delete group error:", error);
      toast.error("An unexpected error occurred while deleting.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4 border">
        <div>
          <h3 className="text-base font-bold text-gray-900">Confirm Deletion</h3>
          <p className="text-xs text-gray-500 mt-1">
            Are you sure you want to completely erase the workflow configuration group{" "}
            <span className="font-bold text-black">"{row.name}"</span>?
          </p>
        </div>
        <div className="flex gap-2 justify-end pt-2">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-colors disabled:bg-gray-700 flex items-center gap-1.5"
          >
            {isPending && <Loader2 size={12} className="animate-spin" />}
            Delete Group
          </button>
        </div>
      </div>
    </div>
  );
}