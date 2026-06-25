"use client";

import React, { useState, useEffect } from "react";
import { Pencil, Trash2, Copy, Check, Loader2, Plus } from "lucide-react";
import CreateGroup from "./Modals/CreateGroup";
import UpdateGroup from "./Modals/UpdateGroup";
import ApprovalLevel from "./ApprovalLevel";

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
  members: Member[];
}

// --- Static Client-Side Stand-in Workflow Table Records ---
const INITIAL_GROUPS_DATA: ApprovalGroupItem[] = [
  {
    id: "GRP-101",
    name: "Finance & Accounting Group",
    defaultApproverId: "user-1",
    defaultApproverFullName: "Chinedum Odii",
    defaultApproverEmail: "chinedum@redtechlimited.com",
    members: [
      { id: "user-1", email: "chinedum@redtechlimited.com", fullName: "Chinedum Odii" },
      { id: "user-2", email: "bukola@redtechlimited.com", fullName: "Bukola Alawiye" },
    ],
  },
  {
    id: "GRP-102",
    name: "Legal & Compliance Board",
    defaultApproverId: "user-3",
    defaultApproverFullName: "Odulu Amos",
    defaultApproverEmail: "odulu@redtechlimited.com",
    members: [
      { id: "user-3", email: "odulu@redtechlimited.com", fullName: "Odulu Amos" },
      { id: "user-4", email: "jane@redtechlimited.com", fullName: "Jane Doe" },
    ],
  },
];

export default function ApprovalWorkflowBody() {
  const [activeTab, setActiveTab] = useState<"approvalGroup" | "approvalLevel">("approvalGroup");
  const [groups, setGroups] = useState<ApprovalGroupItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal tracking variables
  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalGroupItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalGroupItem | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);

  // Fetch mock dynamic records data baseline
  useEffect(() => {
    if (activeTab === "approvalGroup") {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setGroups(INITIAL_GROUPS_DATA);
        setIsLoading(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [activeTab]);

  const handleCopy = (email: string, rowId: string) => {
    navigator.clipboard.writeText(email);
    setCopiedId(rowId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteGroup = () => {
    if (!activeDeleteRow) return;
    setIsActionPending(true);

    setTimeout(() => {
      setGroups((prev) => prev.filter((item) => item.id !== activeDeleteRow.id));
      setIsActionPending(false);
      setActiveDeleteRow(null);
      alert("Approval group removed successfully!");
    }, 700);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      
      {/* 1. Standard Minimalistic Tab Bar Toggle Control Switch */}
      <div className="flex border border-gray-200 w-fit p-1 bg-gray-50 rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab("approvalGroup")}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === "approvalGroup"
              ? "bg-black text-white shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Approval Groups
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("approvalLevel")}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
            activeTab === "approvalLevel"
              ? "bg-black text-white shadow-xs"
              : "text-gray-500 hover:text-gray-900"
          }`}
        >
          Approval Levels
        </button>
      </div>

      {/* 2. Group Tab Layout Panel */}
      {activeTab === "approvalGroup" && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-xs space-y-6 animate-in fade-in duration-150">
          
          {/* Section Header Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-50 pb-5">
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approval Groups</h1>
              <p className="text-xs text-gray-500 mt-0.5">Manage workflow member configurations and fallback approvers.</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCreateModal(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all whitespace-nowrap"
            >
              <Plus size={14} /> Create Group
            </button>
          </div>

          {/* Dynamic Interactive Work Groups Data Grid */}
          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
              <Loader2 className="w-6 h-6 animate-spin text-black" />
              <p className="text-xs font-medium">Loading execution rosters...</p>
            </div>
          ) : groups.length === 0 ? (
            <div className="py-16 text-center border border-dashed rounded-xl border-gray-200">
              <p className="text-sm text-gray-400 font-medium">No system approval groups defined.</p>
            </div>
          ) : (
            <div className="border border-gray-100 rounded-xl overflow-hidden bg-white shadow-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 tracking-wider uppercase border-b border-gray-100">
                    <th className="py-3.5 px-4 w-24">ID</th>
                    <th className="py-3.5 px-4 w-44">Group Name</th>
                    <th className="py-3.5 px-4 w-44">Default Approver</th>
                    <th className="py-3.5 px-4 w-52">Default Approver Email</th>
                    <th className="py-3.5 px-4">Group Members</th>
                    <th className="py-3.5 px-4 text-center w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
                  {groups.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50/40 transition-colors">
                      <td className="py-4 px-4 font-bold text-gray-900 select-all">{row.id}</td>
                      <td className="py-4 px-4 font-semibold text-gray-800">{row.name}</td>
                      <td className="py-4 px-4 font-semibold text-gray-900">{row.defaultApproverFullName}</td>
                      <td className="py-4 px-4 flex items-center gap-2 h-full min-w-[220px]">
                        <span className="truncate">{row.defaultApproverEmail}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(row.defaultApproverEmail, row.id)}
                          className={`p-1.5 rounded-lg border transition-all shrink-0 ${
                            copiedId === row.id
                              ? "bg-black border-black text-white"
                              : "bg-white border-gray-200 text-gray-400 hover:text-black hover:border-gray-300"
                          }`}
                          title="Copy Email"
                        >
                          {copiedId === row.id ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1">
                          {row.members.map((m) => (
                            <span key={m.id} className="inline-flex items-center px-2 py-0.5 bg-gray-50 border border-gray-200 text-gray-600 rounded-md text-[11px]" title={m.email}>
                              {m.fullName}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveUpdateRow(row)}
                            className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent hover:border-black transition-colors"
                            title="Edit Group"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveDeleteRow(row)}
                            className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent hover:border-black transition-colors"
                            title="Delete Group"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3. Render Independent Level Tab Content Block Component directly */}
      {activeTab === "approvalLevel" && <ApprovalLevel />}

      {/* A. Group Create Context View Overlay */}
      {activeCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
            <button 
              onClick={() => setActiveCreateModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
            >
              &times;
            </button>
            <div className="p-1">
              <CreateGroup 
                onSuccessClose={() => setActiveCreateModal(false)} 
              />
            </div>
          </div>
        </div>
      )}

      {/* B. Group Update Context View Overlay */}
      {activeUpdateRow && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
            <button 
              onClick={() => setActiveUpdateRow(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
            >
              &times;
            </button>
            <div className="p-1">
              <UpdateGroup 
                groupData={{
                  id: activeUpdateRow.id,
                  name: activeUpdateRow.name,
                  defaultApproverId: activeUpdateRow.defaultApproverId,
                  members: activeUpdateRow.members.map(m => ({ id: m.id, firstName: m.fullName.split(" ")[0], lastName: m.fullName.split(" ")[1] || "" }))
                }}
                onSuccessClose={() => setActiveUpdateRow(null)} 
              />
            </div>
          </div>
        </div>
      )}

      {/* C. Destructive Group Deletion Assertion Card Prompt */}
      {activeDeleteRow && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4 border animate-in zoom-in-95 duration-150">
            <div>
              <h3 className="text-base font-bold text-gray-900">Confirm Deletion</h3>
              <p className="text-xs text-gray-500 mt-1">
                Are you sure you want to completely erase the workflow criteria routing configuration group{" "}
                <span className="font-bold text-black">"{activeDeleteRow.name}"</span>?
              </p>
            </div>
            
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                disabled={isActionPending}
                onClick={() => setActiveDeleteRow(null)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionPending}
                onClick={handleDeleteGroup}
                className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                {isActionPending && <Loader2 size={12} className="animate-spin" />}
                Delete Group
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// import React, { useCallback, useState } from "react";
// import TableLayout from "../Tables/TableLayout";
// import TabToggle from "../TabToggle";
// import { getAllApprovalWorkflows } from "@/actions/approval-workflow/getAllApprovalWorkflows";
// import Modal from "../Modal";
// import { Icon } from "@iconify/react/dist/iconify.js";
// import CreateGroup from "./Modals/CreateGroup";
// import { RootState } from "@/redux/store";
// import { useSelector } from "react-redux";
// import { useMutation } from "@tanstack/react-query";
// import { closeModal, showToast } from "@/utils";
// import { deleteApprovalWorkflowGroup } from "@/actions/approval-workflow/approvalGroup/deleteApprovalWorkflowGroup";
// import CustomButton from "../CustomButton";
// import Loader from "../Loader";
// import UpdateGroup from "./Modals/UpdateGroup";
// import ApprovalLevel from "./ApprovalLevel";

// export interface Member {
//   id: string;
//   email: string;
//   fullName: string;
// }

// export interface ApprovalGroup {
//   id: string;
//   name: string;
//   defaultApproverId: string;
//   defaultApproverFullName: string;
//   members: Member[];
// }

// const APPROVAL_GROUP_TABLE_HEAD = [
//   { key: "id", title: "ID" },
//   { key: "name", title: "Group Name" },
//   {
//     key: "defaultApproverId",
//     title: "Default Approver ID",
//   },
//   {
//     key: "defaultApproverFullName",
//     title: "Default Approver Full Name",
//   },
//   {
//     key: "members",
//     title: "Members",
//   },
//   { key: "actions", title: "Actions" },
// ];

// const ApprovalWorkflowBody = () => {
//   const [activeTab, setActiveTab] = useState<"approvalGroup" | "approvalLevel">(
//     "approvalGroup",
//   );
//   const { loggedInUser } = useSelector((state: RootState) => state.auth);

//   const tabOptions = [
//     { id: "approvalGroup", label: "Approval Group" },
//     { id: "approvalLevel", label: "Approval Level" },
//   ];

//   const { mutate: deleteGroupMutation, isPending: isDeletingGroup } =
//     useMutation({
//       mutationFn: deleteApprovalWorkflowGroup,
//       onSuccess: (data) => {
//         showToast("success", data.message);
//       },
//       onError: (error: Error) => {
//         showToast("error", error.message);
//       },
//     });

//   const renderApprovalGroupActions = useCallback(
//     (row: ApprovalGroup, refetch: () => void) => {
//       const handleDelete = () => {
//         deleteGroupMutation(
//           {
//             organizationId: loggedInUser?.organizationId || "",
//             id: row.id,
//           },
//           {
//             onSuccess: () => {
//               refetch();
//               closeModal(`deleteGroup-${row.id}`);
//             },
//             onError: () => {
//               closeModal(`deleteGroup-${row.id}`);
//             },
//           },
//         );
//       };

//       return (
//         <>
//           <section className="flex items-center gap-3 justify-center">
//             <Modal
//               useIcon
//               modalIcon="carbon:edit"
//               modalIconStyle="w-5 h-5 text-grey-500 cursor-pointer hover:text-warning-400"
//               modalId={`updateGroup-${row.id}`}
//               modalTitle={`Update Group`}
//               hasCloseButton
//               modalToolTip="Update Group"
//               modalContent={
//                 <UpdateGroup
//                   refetch={refetch}
//                   modalId={`updateGroup-${row.id}`}
//                   groupData={row}
//                 />
//               }
//             />

//             <Modal
//               useIcon
//               modalIcon={"mingcute:delete-2-line"}
//               modalIconStyle="w-5 h-5 text-grey-500 cursor-pointer hover:text-error-600"
//               modalId={`deleteGroup-${row.id}`}
//               modalTitle={`Delete Group?`}
//               modalContent={
//                 <>
//                   <p className="text-lg">
//                     This will delete the group
//                     <span className="font-semibold text-primary-700">
//                       {""} {row.name}
//                     </span>
//                   </p>
//                   <div className="flex items-center justify-center gap-4 p-4">
//                     <div className="w-36">
//                       <CustomButton
//                         onClick={handleDelete}
//                         disabled={isDeletingGroup}
//                         style={isDeletingGroup ? "bg-grey w-full" : "w-full"}
//                         buttonTitle={
//                           isDeletingGroup ? (
//                             <Loader
//                               width={15}
//                               height={15}
//                               bodyStyle="bg-transparent"
//                             />
//                           ) : (
//                             "Delete Group"
//                           )
//                         }
//                       />
//                     </div>

//                     <button
//                       className="btn btn-outline w-36 rounded-md"
//                       onClick={() => closeModal(`deleteGroup-${row.id}`)}
//                     >
//                       Cancel
//                     </button>
//                   </div>
//                 </>
//               }
//               hasCloseButton
//               modalToolTip="Delete Group"
//             />
//           </section>
//         </>
//       );
//     },
//     [deleteGroupMutation, isDeletingGroup, loggedInUser?.organizationId],
//   );

//   const PageAction = (refetch: () => void) => (
//     <>
//       <Modal
//         modalIcon={"mingcute:add-line"}
//         modalIconStyle="w-5 h-5"
//         modalId={`createGroup`}
//         modalTitle={
//           <div className="flex items-center gap-3">
//             <Icon icon="solar:users-group-two-rounded-outline" />
//             <h3 className="font-bold text-2xl text-left">Create Group</h3>
//           </div>
//         }
//         modalContent={
//           <>
//             <CreateGroup modalId="createGroup" refetch={refetch} />
//           </>
//         }
//         hasCloseButton
//         modalToolTip="Create Group"
//         buttonText="Create Group"
//       />
//     </>
//   );

//   return (
//     <>
//       <div className="w-full flex items-center justify-start">
//         <TabToggle
//           options={tabOptions}
//           activeTab={activeTab}
//           onChange={(tab: string) =>
//             setActiveTab(tab as "approvalGroup" | "approvalLevel")
//           }
//         />
//       </div>

//       {activeTab == "approvalGroup" && (
//         <main>
//           <TableLayout
//             hasPadding
//             hasFilters
//             bodyTitleAction={PageAction}
//             title="Approval Groups"
//             bodyDescription="View and manage approval groups"
//             subTitle="Available Approval Groups"
//             subTitleIcon={"mingcute:group-line"}
//             queryKey="getApprovalGroups"
//             queryFn={getAllApprovalWorkflows}
//             tableHead={APPROVAL_GROUP_TABLE_HEAD}
//             organizationId={loggedInUser?.organizationId}
//             renderActions={renderApprovalGroupActions}
//             refreshData={false}
//           />
//         </main>
//       )}

//       {activeTab === "approvalLevel" && <ApprovalLevel />}
//     </>
//   );
// };

// export default ApprovalWorkflowBody;
