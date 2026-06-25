"use client";

import React, { useState, useEffect } from "react";
import { Pencil, Trash2, Loader2, Plus } from "lucide-react";
import AddApprovalLevel from "./Modals/AddApprovalLevel";
import UpdateApprovalLevel from "./Modals/UpdateApprovalLevel";

// 1. Updated Interface to match ApprovalLevelBlueprint structure safely
export interface ApprovalLevelItem {
  id: string;
  levelType: string;
  groups: {
    id: string;
    name: string;
    level: number; // Removed optional modifier (?) to strictly satisfy the blueprint assignment
  }[];
}

// --- Static Client-Side Stand-in Table Records ---
const INITIAL_DUMMY_DATA: ApprovalLevelItem[] = [
  {
    id: "LVL-001",
    levelType: "Level One",
    groups: [
      { id: "group-1", name: "Finance & Accounting Group", level: 1 },
    ],
  },
  {
    id: "LVL-002",
    levelType: "Level Two",
    groups: [
      { id: "group-2", name: "DevOps Infrastructure Team", level: 2 },
      { id: "group-4", name: "HR Operations Unit", level: 2 },
    ],
  },
];

export default function ApprovalLevel() {
  const [items, setItems] = useState<ApprovalLevelItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal tracking variables 
  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalLevelItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalLevelItem | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);

  // Mock initial component dynamic data loader mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setItems(INITIAL_DUMMY_DATA);
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleDelete = () => {
    if (!activeDeleteRow) return;
    setIsActionPending(true);

    setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== activeDeleteRow.id));
      setIsActionPending(false);
      setActiveDeleteRow(null);
      alert("Approval level removed successfully!");
    }, 700);
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white border border-gray-100 rounded-2xl shadow-xs space-y-6">
      
      {/* Header Module Bar Control */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-50 pb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approval Levels</h1>
          <p className="text-xs text-gray-500 mt-0.5">View, configure, and manage system fallback approval level sequences.</p>
        </div>
        <button
          type="button"
          onClick={() => setActiveCreateModal(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all whitespace-nowrap"
        >
          <Plus size={14} /> Create Approval Level
        </button>
      </div>

      {/* Structured Independent Data Matrix Component */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
          <Loader2 className="w-6 h-6 animate-spin text-black" />
          <p className="text-xs font-medium">Loading approval configurations...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center border border-dashed rounded-xl border-gray-200">
          <p className="text-sm text-gray-400 font-medium">No configuration layers assigned yet.</p>
        </div>
      ) : (
        <div className="border border-gray-100 rounded-xl overflow-hidden bg-white shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 tracking-wider uppercase border-b border-gray-100">
                <th className="py-3.5 px-4 w-24">ID</th>
                <th className="py-3.5 px-4 w-48">Level Type</th>
                <th className="py-3.5 px-4">Assigned Workflow Groups</th>
                <th className="py-3.5 px-4 text-center w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
              {items.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50/40 transition-colors">
                  <td className="py-4 px-4 font-bold text-gray-900 select-all">{row.id}</td>
                  <td className="py-4 px-4 font-semibold text-gray-700">{row.levelType}</td>
                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {row.groups.map((g) => (
                        <span key={g.id} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md font-medium text-[11px]">
                          {g.name}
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
                        title="Edit Configuration"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDeleteRow(row)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent hover:border-black transition-colors"
                        title="Delete Level"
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

      {/* ================= MODAL OVERLAYS LAYER ================= */}

      {/* A. Create Level Dynamic Dialog Block */}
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
              <AddApprovalLevel 
                onSuccessClose={() => setActiveCreateModal(false)} 
              />
            </div>
          </div>
        </div>
      )}

      {/* B. Update Level Dynamic Dialog Block */}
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
              <UpdateApprovalLevel 
                levelData={activeUpdateRow}
                onSuccessClose={() => setActiveUpdateRow(null)} 
              />
            </div>
          </div>
        </div>
      )}

      {/* C. Destructive Delete Modal Confirmation Container */}
      {activeDeleteRow && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4 border animate-in zoom-in-95 duration-150">
            <div>
              <h3 className="text-base font-bold text-gray-900">Confirm Structural Deletion</h3>
              <p className="text-xs text-gray-500 mt-1">
                Are you sure you want to delete the approval level rule configuration for{" "}
                <span className="font-bold text-black">"{activeDeleteRow.levelType}"</span>? This step cannot be automatically undone.
              </p>
            </div>
            
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                disabled={isActionPending}
                onClick={() => setActiveDeleteRow(null)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionPending}
                onClick={handleDelete}
                className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-colors disabled:bg-gray-700 flex items-center gap-1.5"
              >
                {isActionPending && <Loader2 size={12} className="animate-spin" />}
                Delete Layer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// "use client";
// import React, { useCallback } from "react";
// import TableLayout from "../Tables/TableLayout";
// import { getApprovalLevels } from "@/actions/approval-workflow/getApprovalLevels";
// import { useSelector } from "react-redux";
// import { RootState } from "@/redux/store";
// import Modal from "../Modal";
// import { Icon } from "@iconify/react/dist/iconify.js";
// import AddApprovalLevel from "./Modals/AddApprovalLevel";
// import { closeModal, showToast } from "@/utils";
// import UpdateApprovalLevel from "./Modals/UpdateApprovalLevel";
// import CustomButton from "../CustomButton";
// import Loader from "../Loader";
// import { useMutation } from "@tanstack/react-query";
// import { deleteApprovalLevel } from "@/actions/approval-workflow/approvalLevel/deleteApprovalLevel";

// export interface Group {
//   id: string;
//   name: string;
// }

// export interface ApprovalLevel {
//   id: string;
//   levelType: string;
//   groups: {
//     id: string;
//     name: string;
//     level: number;
//   }[];
// }

// const APPROVAL_LEVEL_TABLE_HEAD = [
//   { key: "id", title: "ID" },
//   { key: "levelType", title: "Level Type" },
//   {
//     key: "groups",
//     title: "Groups",
//   },
//   { key: "actions", title: "Actions" },
// ];

// const ApprovalLevel = () => {
//   const { loggedInUser } = useSelector((state: RootState) => state.auth);

//   const { mutate: deleteLevelMutation, isPending: isDeletingLevel } =
//     useMutation({
//       mutationFn: deleteApprovalLevel,
//       onSuccess: (data) => {
//         showToast("success", data.message);
//       },
//       onError: (error: Error) => {
//         showToast("error", error.message);
//       },
//     });

//   const renderApprovalLevelActions = useCallback(
//     (row: ApprovalLevel, refetch: () => void) => {
//       const handleDelete = () => {
//         deleteLevelMutation(
//           {
//             organizationId: loggedInUser?.organizationId || "",
//             id: row.id,
//           },
//           {
//             onSuccess: () => {
//               refetch();
//               closeModal(`deleteLevel-${row.id}`);
//             },
//             onError: () => {
//               closeModal(`deleteLevel-${row.id}`);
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
//               modalId={`updateLevel-${row.id}`}
//               modalTitle={`Update Level`}
//               hasCloseButton
//               modalToolTip="Update Level"
//               modalContent={
//                 <UpdateApprovalLevel
//                   refetch={refetch}
//                   modalId={`updateLevel-${row.id}`}
//                   levelData={row}
//                 />
//               }
//             />

//             <Modal
//               useIcon
//               modalIcon={"mingcute:delete-2-line"}
//               modalIconStyle="w-5 h-5 text-grey-500 cursor-pointer hover:text-error-600"
//               modalId={`deleteLevel-${row.id}`}
//               modalTitle={`Delete Level?`}
//               modalContent={
//                 <>
//                   <p className="text-lg">
//                     This will delete the
//                     <span className="font-semibold text-primary-600">
//                       {""} {row.levelType}
//                     </span>{" "}
//                     approval
//                   </p>
//                   <div className="flex items-center justify-center gap-4 p-4">
//                     <div className="w-36">
//                       <CustomButton
//                         onClick={handleDelete}
//                         disabled={isDeletingLevel}
//                         style={isDeletingLevel ? "bg-grey" : ""}
//                         buttonTitle={
//                           isDeletingLevel ? (
//                             <Loader
//                               width={15}
//                               height={15}
//                               bodyStyle="bg-transparent"
//                             />
//                           ) : (
//                             "Delete Level"
//                           )
//                         }
//                       />
//                     </div>

//                     <button
//                       className="btn btn-outline w-36 rounded-md"
//                       onClick={() => closeModal(`deleteLevel-${row.id}`)}
//                     >
//                       Cancel
//                     </button>
//                   </div>
//                 </>
//               }
//               hasCloseButton
//               modalToolTip="Delete Level"
//             />
//           </section>
//         </>
//       );
//     },
//     [deleteLevelMutation, isDeletingLevel, loggedInUser?.organizationId],
//   );

//   const PageAction = (refetch: () => void) => (
//     <>
//       <Modal
//         modalIcon={"mingcute:add-line"}
//         modalIconStyle="w-5 h-5"
//         modalId={`createApprovalLevel`}
//         modalTitle={
//           <div className="flex items-center gap-3">
//             <Icon icon="lets-icons:check-ring-round" />
//             <h3 className="font-bold text-2xl text-left">
//               Create Approval Level
//             </h3>
//           </div>
//         }
//         modalContent={
//           <>
//             <AddApprovalLevel modalId="createApprovalLevel" refetch={refetch} />
//           </>
//         }
//         hasCloseButton
//         modalToolTip="Create Approval Level"
//         buttonText="Create Approval Level"
//       />
//     </>
//   );

//   return (
//     <>
//       <main>
//         <TableLayout
//           hasPadding
//           hasFilters={false}
//           bodyTitleAction={PageAction}
//           title="Approval Levels"
//           bodyDescription="View and manage approval levels"
//           subTitle="Available Approval Levels"
//           subTitleIcon={"hugeicons:text-check"}
//           queryKey="getApprovalLevels"
//           queryFn={getApprovalLevels}
//           tableHead={APPROVAL_LEVEL_TABLE_HEAD}
//           refreshData={false}
//           organizationId={loggedInUser?.organizationId}
//           renderActions={renderApprovalLevelActions}
//         />
//       </main>
//     </>
//   );
// };

// export default ApprovalLevel;
