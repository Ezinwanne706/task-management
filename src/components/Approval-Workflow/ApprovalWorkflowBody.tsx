"use client";

import React, { useState, useMemo } from "react";
import { Copy, Check, Loader2, Plus, Users } from "lucide-react";
import { useQuery, useQueries } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  getApprovalGroupsByOrgAction,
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

export default function ApprovalWorkflowBody() {
  const [activeTab, setActiveTab] = useState<TabType>("approvalGroup");
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalGroupItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalGroupItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // 1. Fetch approval groups
  const {
    data: rawGroupsData = [],
    isLoading: isGroupsQueryLoading,
    refetch: refetchGroups
  } = useQuery({
    queryKey: ["approval-groups", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const res = await getApprovalGroupsByOrgAction({ organizationId });
      const data = res.success ? (res.data as any) : null;
      const list = data?.items || data || [];

      return Array.isArray(list)
        ? list.filter((g: any) => g.isDeleted !== true)
        : [];
    },
    enabled: !isUserLoading && !!organizationId && activeTab === "approvalGroup",
  });

  // 2. Fetch members for each group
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

  // 3. Assemble final groups list (Resolving Default Approver directly from members)
  const groups: ApprovalGroupItem[] = useMemo(() => {
    return rawGroupsData
      .filter((item: any) => item.isDeleted !== true)
      .map((item: any, index: number) => {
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

        // Match default approver inside the fetched group members array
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
  }, [rawGroupsData, groupMembersQueries, organizationId]);

  const isMembersLoading = groupMembersQueries.some(q => q.isLoading);
  const isGlobalLoading = isUserLoading || (isGroupsQueryLoading && activeTab === "approvalGroup") || isMembersLoading;

  const handleCopy = (email: string, id: string) => {
    if (!email || email === "N/A") return;
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    toast.success("Email copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  // --- Table template column definitions -----------------------------
  // Note: no "actions" column here — CustomTable builds the "..." Edit/Delete
  // column automatically from the onEdit/onDelete props passed to TablePage below.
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
              <span key={m.id} className="inline-flex items-center px-2 py-0.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-md text-[11px]" title={m.email}>
                {m.fullName}
              </span>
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
// "use client";

// import React, { useState, useMemo } from "react";
// import { Pencil, Trash2, Copy, Check, Loader2, Plus, Users } from "lucide-react";
// import { useQuery, useQueries } from "@tanstack/react-query";
// import toast from "react-hot-toast";

// import { 
//   getApprovalGroupsByOrgAction, 
//   getApprovalGroupsUsersAction,
// } from "@/actions/approvalWorkflow/getApprovalWorkflow";
// import { useUser } from "@/context/UserContext";
// import CreateGroup from "./Modals/CreateGroup";
// import UpdateGroup from "./Modals/UpdateGroup";
// import ApprovalLevel from "./ApprovalLevel";
// import { deleteApprovalGroup } from "@/actions/approvalWorkflow/deleteApprovalWorkflow";

// export interface Member {
//   id: string;
//   email: string;
//   fullName: string;
// }

// export interface ApprovalGroupItem {
//   id: string;
//   name: string;
//   defaultApproverId: string;
//   defaultApproverFullName: string;
//   defaultApproverEmail: string; 
//   organizationId: string; 
//   members: Member[];
//   isDeleted?: boolean;
// }

// type TabType = "approvalGroup" | "approvalLevel";

// export default function ApprovalWorkflowBody() {
//   const [activeTab, setActiveTab] = useState<TabType>("approvalGroup");
//   const { realUser, isLoading: isUserLoading } = useUser();
//   const organizationId = realUser?.organizationId;

//   const [activeCreateModal, setActiveCreateModal] = useState(false);
//   const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalGroupItem | null>(null);
//   const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalGroupItem | null>(null);

//   // 1. Fetch approval groups
//   const { 
//     data: rawGroupsData = [], 
//     isLoading: isGroupsQueryLoading,
//     refetch: refetchGroups
//   } = useQuery({
//     queryKey: ["approval-groups", organizationId],
//     queryFn: async () => {
//       if (!organizationId) return [];
//       const res = await getApprovalGroupsByOrgAction({ organizationId });
//       const data = res.success ? (res.data as any) : null;
//       const list = data?.items || data || [];
      
//       return Array.isArray(list) 
//         ? list.filter((g: any) => g.isDeleted !== true) 
//         : [];
//     },
//     enabled: !isUserLoading && !!organizationId && activeTab === "approvalGroup", 
//   });

//   // 2. Fetch members for each group
//   const groupMembersQueries = useQueries({
//     queries: rawGroupsData.map((group: any) => ({
//       queryKey: ["approval-group-members", group.id],
//       queryFn: async () => {
//         const res = await getApprovalGroupsUsersAction({ id: group.id });
//         if (res.success && res.data) {
//           const rawUsers = res.data?.approvalGroupUsers || (Array.isArray(res.data) ? res.data : []);
          
//           return Array.isArray(rawUsers) 
//             ? rawUsers.filter((u: any) => u.isDeleted !== true)
//             : [];
//         }
//         return [];
//       },
//       enabled: !!group.id && activeTab === "approvalGroup",
//     })),
//   });

//   // 3. Assemble final groups list (Resolving Default Approver directly from members)
//   const groups: ApprovalGroupItem[] = useMemo(() => {
//     return rawGroupsData
//       .filter((item: any) => item.isDeleted !== true)
//       .map((item: any, index: number) => {
//         const defaultApproverId = item.defaultApprovalUserId || "";
//         const rawMembers = groupMembersQueries[index]?.data || [];
        
//         // Map members list
//         const members: Member[] = (Array.isArray(rawMembers) ? rawMembers : [])
//           .filter((m: any) => m.isDeleted !== true)
//           .map((m: any) => {
//             const memberId = m.userId || m.id || "";
//             const userObj = m.user; 
            
//             const fullName = userObj 
//               ? `${userObj.firstName || ""} ${userObj.lastName || ""}`.trim() 
//               : "Unknown Member";

//             return {
//               id: memberId,
//               email: userObj?.email || m.email || "N/A",
//               fullName: fullName || "Unknown Member"
//             };
//           });

//         // Match default approver inside the fetched group members array
//         const defaultApproverMember = members.find((m) => m.id === defaultApproverId);

//         return {
//           id: item.id || "",
//           name: item.name || "Unnamed Group",
//           defaultApproverId,
//           defaultApproverFullName: defaultApproverMember?.fullName || (defaultApproverId ? "Not in Group Members" : "Unassigned"),
//           defaultApproverEmail: defaultApproverMember?.email || "N/A",
//           organizationId: item.organizationId || item.organisationId || organizationId || "", 
//           members,
//         };
//       });
//   }, [rawGroupsData, groupMembersQueries, organizationId]);

//   const isMembersLoading = groupMembersQueries.some(q => q.isLoading);
//   const isGlobalLoading = isUserLoading || (isGroupsQueryLoading && activeTab === "approvalGroup") || isMembersLoading;

//   return (
//     <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
//       <div className="flex border border-gray-200 w-fit p-1 bg-gray-50 rounded-xl">
//         {(["approvalGroup", "approvalLevel"] as const).map((tab) => (
//           <button
//             key={tab}
//             type="button"
//             onClick={() => setActiveTab(tab)}
//             className={`px-4 py-2 text-xs font-bold rounded-lg transition-all capitalize ${
//               activeTab === tab ? "bg-black text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
//             }`}
//           >
//             {tab === "approvalGroup" ? "Approval Groups" : "Approval Levels"}
//           </button>
//         ))}
//       </div>

//       {activeTab === "approvalGroup" && (
//         <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-50 pb-5">
//             <div>
//               <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approval Groups</h1>
//               <p className="text-xs text-gray-500 mt-0.5">Manage workflow member configurations and fallback approvers.</p>
//             </div>
//             <button
//               type="button"
//               disabled={!organizationId}
//               onClick={() => setActiveCreateModal(true)}
//               className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
//             >
//               <Plus size={14} /> Create Group
//             </button>
//           </div>

//           {isGlobalLoading ? (
//             <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
//               <Loader2 className="w-6 h-6 animate-spin text-black" />
//               <p className="text-xs font-medium">Loading approval groups...</p>
//             </div>
//           ) : !organizationId ? (
//             <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 text-gray-500 text-xs font-medium">
//               No active organization context found.
//             </div>
//           ) : groups.length === 0 ? (
//             <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 flex flex-col items-center justify-center gap-2">
//               <Users size={24} className="text-gray-300" />
//               <p className="text-xs text-gray-400 font-medium">No system approval groups defined for your organization.</p>
//             </div>
//           ) : (
//             <GroupsTable 
//               groups={groups} 
//               onEdit={setActiveUpdateRow} 
//               onDelete={setActiveDeleteRow} 
//             />
//           )}
//         </div>
//       )}

//       {activeTab === "approvalLevel" && <ApprovalLevel />}

//       <Modal isOpen={activeCreateModal} onClose={() => setActiveCreateModal(false)}>
//         <CreateGroup onSuccessClose={() => { setActiveCreateModal(false); refetchGroups(); }} />
//       </Modal>

//       <Modal isOpen={!!activeUpdateRow} onClose={() => setActiveUpdateRow(null)}>
//         {activeUpdateRow && (
//           <UpdateGroup 
//             groupData={activeUpdateRow} 
//             onSuccessClose={() => { 
//               setActiveUpdateRow(null); 
//               refetchGroups(); 
//             }} 
//           />
//         )}
//       </Modal>

//       <DeleteModal 
//         row={activeDeleteRow} 
//         onClose={() => setActiveDeleteRow(null)} 
//         onSuccess={() => { setActiveDeleteRow(null); refetchGroups(); }} 
//       />
//     </div>
//   );
// }

// function GroupsTable({ 
//   groups, 
//   onEdit, 
//   onDelete 
// }: { 
//   groups: ApprovalGroupItem[]; 
//   onEdit: (g: ApprovalGroupItem) => void; 
//   onDelete: (g: ApprovalGroupItem) => void; 
// }) {
//   const [copiedId, setCopiedId] = useState<string | null>(null);

//   const handleCopy = (email: string, id: string) => {
//     if (!email || email === "N/A") return;
//     navigator.clipboard.writeText(email);
//     setCopiedId(id);
//     toast.success("Email copied to clipboard!");
//     setTimeout(() => setCopiedId(null), 2000);
//   };

//   return (
//     <div className="border border-gray-100 rounded-xl overflow-hidden bg-white shadow-sm">
//       <table className="w-full text-left border-collapse">
//         <thead>
//           <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 tracking-wider uppercase border-b border-gray-100">
//             <th className="py-3.5 px-4 w-24">ID</th>
//             <th className="py-3.5 px-4 w-44">Group Name</th>
//             <th className="py-3.5 px-4 w-44">Default Approver</th>
//             <th className="py-3.5 px-4 w-52">Default Approver Email</th>
//             <th className="py-3.5 px-4">Group Members</th>
//             <th className="py-3.5 px-4 text-center w-24">Actions</th>
//           </tr>
//         </thead>
//         <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
//           {groups.map((row) => (
//             <tr key={row.id} className="hover:bg-gray-50/40 transition-colors">
//               <td className="py-4 px-4 font-bold text-gray-900 select-all max-w-[100px] truncate" title={row.id}>
//                 {row.id}
//               </td>
//               <td className="py-4 px-4 font-semibold text-gray-800">{row.name}</td>
//               <td className="py-4 px-4 font-semibold text-gray-600 select-all">
//                 {row.defaultApproverFullName}
//               </td>
//               <td className="py-4 px-4 flex items-center gap-2 h-full min-w-[220px]">
//                 <span className="truncate" title={row.defaultApproverEmail}>{row.defaultApproverEmail}</span>
//                 {row.defaultApproverEmail !== "N/A" && (
//                   <button
//                     type="button"
//                     onClick={() => handleCopy(row.defaultApproverEmail, row.id)}
//                     className={`p-1.5 rounded-lg border transition-all shrink-0 ${
//                       copiedId === row.id
//                         ? "bg-black border-black text-white"
//                         : "bg-white border-gray-200 text-gray-400 hover:text-black hover:border-gray-300"
//                     }`}
//                   >
//                     {copiedId === row.id ? <Check size={12} /> : <Copy size={12} />}
//                   </button>
//                 )}
//               </td>
//               <td className="py-4 px-4">
//                 {row.members.length > 0 ? (
//                   <div className="flex flex-wrap gap-1">
//                     {row.members.map((m) => (
//                       <span key={m.id} className="inline-flex items-center px-2 py-0.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-md text-[11px]" title={m.email}>
//                         {m.fullName}
//                       </span>
//                     ))}
//                   </div>
//                 ) : (
//                   <span className="text-gray-400 italic text-[11px]">No registered members</span>
//                 )}
//               </td>
//               <td className="py-4 px-4 text-center">
//                 <div className="flex items-center justify-center gap-1.5">
//                   <button
//                     type="button"
//                     onClick={() => onEdit(row)}
//                     className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent transition-colors"
//                   >
//                     <Pencil size={13} />
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => onDelete(row)}
//                     className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent transition-colors"
//                   >
//                     <Trash2 size={13} />
//                   </button>
//                 </div>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// function Modal({ 
//   isOpen, 
//   onClose, 
//   children 
// }: { 
//   isOpen: boolean; 
//   onClose: () => void; 
//   children: React.ReactNode; 
// }) {
//   if (!isOpen) return null;
//   return (
//     <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
//         <button 
//           type="button"
//           onClick={onClose}
//           className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold z-10"
//         >
//           &times;
//         </button>
//         <div className="p-1">{children}</div>
//       </div>
//     </div>
//   );
// }

// function DeleteModal({ 
//   row, 
//   onClose, 
//   onSuccess 
// }: { 
//   row: ApprovalGroupItem | null; 
//   onClose: () => void; 
//   onSuccess: () => void; 
// }) {
//   const [isPending, setIsPending] = useState(false);
//   if (!row) return null;

//   const handleDelete = async () => {
//     setIsPending(true);
//     try {
//       const res = await deleteApprovalGroup({
//         id: row.id,
//         organizationId: row.organizationId,
//       });

//       if (res.success) {
//         toast.success("Approval group deleted successfully.");
//         onSuccess();
//       } else {
//         //toast.error(res.error || res.message || "Failed to delete approval group.");
//          toast.error( res.message || "Failed to delete approval group.");
//       }
//     } catch (error: any) {
//       console.error("Delete group error:", error);
//       toast.error("An unexpected error occurred while deleting.");
//     } finally {
//       setIsPending(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4 border">
//         <div>
//           <h3 className="text-base font-bold text-gray-900">Confirm Deletion</h3>
//           <p className="text-xs text-gray-500 mt-1">
//             Are you sure you want to completely erase the workflow configuration group{" "}
//             <span className="font-bold text-black">"{row.name}"</span>?
//           </p>
//         </div>
//         <div className="flex gap-2 justify-end pt-2">
//           <button
//             type="button"
//             disabled={isPending}
//             onClick={onClose}
//             className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50"
//           >
//             Cancel
//           </button>
//           <button
//             type="button"
//             disabled={isPending}
//             onClick={handleDelete}
//             className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-colors disabled:bg-gray-700 flex items-center gap-1.5"
//           >
//             {isPending && <Loader2 size={12} className="animate-spin" />}
//             Delete Group
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
