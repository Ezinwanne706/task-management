"use client";

import React, { useState, useMemo } from "react";
import { Loader2, Plus } from "lucide-react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { useUser } from "@/context/UserContext";
import {
  getApprovalLevelByOrgAction,
  getApprovalLevelsbyIdAction,
  getApprovalGroupsbyIdAction,
} from "@/actions/approvalWorkflow/getApprovalWorkflow";
import AddApprovalLevel from "./Modals/CreateApprovalLevel";
import UpdateApprovalLevel from "./Modals/UpdateApprovalLevel";
import { deleteApprovalLevel } from "@/actions/approvalWorkflow/deleteApprovalWorkflow";
import TablePage from "../common/TablePage";
import { Column } from "../common/CustomTable";

export interface GroupItem {
  id: string;
  name: string;
  level: number;
}

export interface ApprovalLevelItem {
  id: string;
  levelType: string;
  groups: GroupItem[];
  isDeleted?: boolean;
}

export default function ApprovalLevel() {
  const { realUser, isLoading: isUserLoading } = useUser();
  const organizationId = realUser?.organizationId;

  // Modal states
  const [activeCreateModal, setActiveCreateModal] = useState(false);
  const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalLevelItem | null>(null);
  const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalLevelItem | null>(null);
  const [isActionPending, setIsActionPending] = useState(false);

  // 1. Fetch base approval levels for the organization & filter out soft-deleted ones
  const {
    data: rawLevelsData = [],
    isLoading: isLevelsLoading,
    refetch: refetchLevels,
  } = useQuery({
    queryKey: ["approval-levels", organizationId],
    queryFn: async () => {
      if (!organizationId) return [];
      const res = await getApprovalLevelByOrgAction({ organizationId });
      if (!res.success || !res.data) {
        if (res.message) toast.error(res.message);
        return [];
      }
      const list = Array.isArray(res.data) ? res.data : [];

      // Filter out approval levels where isDeleted is true
      return list.filter((level: any) => level.isDeleted !== true);
    },
    enabled: !isUserLoading && !!organizationId,
  });

  // 2. Fetch approval level details containing approvalLevelGroups
  const levelGroupsQueries = useQueries({
    queries: rawLevelsData.map((level: any) => ({
      queryKey: ["approval-level-groups", level.id],
      queryFn: async () => {
        const res = await getApprovalLevelsbyIdAction({ id: level.id });
        if (!res.success || !res.data) {
          if (res.message) toast.error(res.message);
          return [];
        }

        // Target res.data.approvalLevelGroups
        const groups = res.data?.approvalLevelGroups || res.data || [];
        const groupList = Array.isArray(groups) ? groups : [];

        // Filter out nested groups marked as deleted
        return groupList.filter((g: any) => g.isDeleted !== true);
      },
      enabled: !!level.id,
    })),
  });

  // 3. Extract unique approvalGroupId strings
  const uniqueGroupIds = useMemo(() => {
    const ids = new Set<string>();

    levelGroupsQueries.forEach((query) => {
      if (query.data && Array.isArray(query.data)) {
        query.data.forEach((groupRef: any) => {
          if (groupRef.approvalGroupId) {
            ids.add(groupRef.approvalGroupId);
          }
        });
      }
    });

    return Array.from(ids);
  }, [levelGroupsQueries]);

  // 4. Resolve group metadata
  const groupDetailsQueries = useQueries({
    queries: uniqueGroupIds.map((approvalGroupId) => ({
      queryKey: ["approval-group-by-id", approvalGroupId],
      queryFn: async () => {
        const res = await getApprovalGroupsbyIdAction({ id: approvalGroupId });
        if (!res.success || !res.data) return null;

        // Ignore group details if soft-deleted
        if (res.data.isDeleted === true) return null;

        return {
          id: approvalGroupId,
          data: res.data,
        };
      },
      enabled: !!approvalGroupId,
      staleTime: 5 * 60 * 1000,
    })),
  });

  // 5. Build lookup map: approvalGroupId -> Group Name
  const groupNamesMap = useMemo(() => {
    const map: Record<string, string> = {};

    groupDetailsQueries.forEach((query) => {
      if (query.data?.data) {
        const g = query.data.data as any;
        const id = query.data.id;
        map[id] = g.name || g.groupName || "Unnamed Group";
      }
    });

    return map;
  }, [groupDetailsQueries]);

  // 6. Assemble final UI items with resolved names
  const items: ApprovalLevelItem[] = useMemo(() => {
    return rawLevelsData
      .filter((level: any) => level.isDeleted !== true)
      .map((level: any, index: number) => {
        const levelId = level.id || level._id || "N/A";
        const rawLevelGroups = levelGroupsQueries[index]?.data || [];

        const groups: GroupItem[] = rawLevelGroups
          .filter((gRef: any) => gRef.isDeleted !== true)
          .map((gRef: any) => {
            const groupId = gRef.approvalGroupId || "";
            const resolvedName = groupNamesMap[groupId] || "Loading Group Name...";

            return {
              id: groupId || gRef.id,
              name: resolvedName,
              // Guaranteed number type to fix ApprovalLevelBlueprint mismatch
              level: Number(gRef.level ?? level.levelType ?? 1),
            };
          });

        return {
          id: levelId,
          levelType: level.levelType ? `Level ${level.levelType}` : "Level 1",
          groups,
        };
      });
  }, [rawLevelsData, levelGroupsQueries, groupNamesMap]);

  const isLevelGroupsLoading = levelGroupsQueries.some((q) => q.isLoading);
  const isGroupDetailsLoading = groupDetailsQueries.some((q) => q.isLoading);
  const isLoading =
    isUserLoading ||
    isLevelsLoading ||
    isLevelGroupsLoading ||
    isGroupDetailsLoading;

  // Real Delete Action Execution
  const handleDelete = async () => {
    if (!activeDeleteRow || !organizationId) return;
    setIsActionPending(true);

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
      setIsActionPending(false);
    }
  };

  // --- Table template column definitions -----------------------------
  // Note: no "actions" column here — CustomTable builds the "..." Edit/Delete
  // column automatically from the onEdit/onDelete props passed to TablePage below.
  const columns: Column<ApprovalLevelItem>[] = [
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
      key: "levelType",
      header: "Level Type",
      headerClassName: "w-48",
      cellClassName: "font-semibold text-gray-700",
    },
    {
      key: "groups",
      header: "Assigned Workflow Groups",
      render: (_value, row) =>
        row.groups.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {row.groups.map((g, idx) => (
              <span
                key={g.id || idx}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md font-medium text-[11px]"
              >
                {g.name}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-gray-400 italic text-[11px]">No groups linked</span>
        ),
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {!organizationId && !isUserLoading ? (
        <>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approval Levels</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              View, configure, and manage system fallback approval level sequences.
            </p>
          </div>
          <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 text-gray-500 text-xs font-medium">
            No active organization context found. Please confirm environment setup.
          </div>
        </>
      ) : (
        <TablePage<ApprovalLevelItem>
          title="Approval Levels"
          description="View, configure, and manage system fallback approval level sequences."
          data={items}
          columns={columns}
          rowKey={(row) => row.id}
          isLoading={isLoading}
          loadingText="Resolving approval group names..."
          emptyTitle="No configuration layers assigned yet."
          emptyDescription=""
          primaryAction={{
            label: "Create Approval Level",
            icon: <Plus size={14} />,
            onClick: () => setActiveCreateModal(true),
          }}
          onEdit={(row) => setActiveUpdateRow(row)}
          onDelete={(row) => setActiveDeleteRow(row)}
        />
      )}

      {/* Modals */}
      {activeCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
            <button
              type="button"
              onClick={() => setActiveCreateModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
            >
              &times;
            </button>
            <div className="p-1">
              <AddApprovalLevel
                onSuccessClose={(message?: string) => {
                  setActiveCreateModal(false);
                  refetchLevels();
                  toast.success(message || "Approval level created successfully.");
                }}
              />
            </div>
          </div>
        </div>
      )}

      {activeUpdateRow && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
            <button
              type="button"
              onClick={() => setActiveUpdateRow(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
            >
              &times;
            </button>
            <div className="p-1">
              <UpdateApprovalLevel
                levelData={activeUpdateRow}
                onSuccessClose={(message?: string) => {
                  setActiveUpdateRow(null);
                  refetchLevels();
                  toast.success(message || "Approval level updated successfully.");
                }}
              />
            </div>
          </div>
        </div>
      )}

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

// import React, { useState, useMemo } from "react";
// import { Pencil, Trash2, Loader2, Plus } from "lucide-react";
// import { useQuery, useQueries } from "@tanstack/react-query";
// import { useUser } from "@/context/UserContext";
// import { 
//   getApprovalLevelByOrgAction, 
//   getApprovalLevelsbyIdAction, 
//   getApprovalGroupsbyIdAction,
// } from "@/actions/approvalWorkflow/getApprovalWorkflow";
// import AddApprovalLevel from "./Modals/AddApprovalLevel";
// import UpdateApprovalLevel from "./Modals/UpdateApprovalLevel";
// import { deleteApprovalLevel } from "@/actions/approvalWorkflow/deleteApprovalWorkflow";

// export interface GroupItem {
//   id: string;
//   name: string;
//   level: number;
// }

// export interface ApprovalLevelItem {
//   id: string;
//   levelType: string;
//   groups: GroupItem[];
//   isDeleted?: boolean;
// }

// export default function ApprovalLevel() {
//   const { realUser, isLoading: isUserLoading } = useUser();
//   const organizationId = realUser?.organizationId;

//   // Modal states
//   const [activeCreateModal, setActiveCreateModal] = useState(false);
//   const [activeUpdateRow, setActiveUpdateRow] = useState<ApprovalLevelItem | null>(null);
//   const [activeDeleteRow, setActiveDeleteRow] = useState<ApprovalLevelItem | null>(null);
//   const [isActionPending, setIsActionPending] = useState(false);

//   // 1. Fetch base approval levels for the organization & filter out soft-deleted ones
//   const {
//     data: rawLevelsData = [],
//     isLoading: isLevelsLoading,
//     refetch: refetchLevels,
//   } = useQuery({
//     queryKey: ["approval-levels", organizationId],
//     queryFn: async () => {
//       if (!organizationId) return [];
//       const res = await getApprovalLevelByOrgAction({ organizationId });
//       if (!res.success || !res.data) return [];
//       const list = Array.isArray(res.data) ? res.data : [];
      
//       // Filter out approval levels where isDeleted is true
//       return list.filter((level: any) => level.isDeleted !== true);
//     },
//     enabled: !isUserLoading && !!organizationId,
//   });

//   // 2. Fetch approval level details containing approvalLevelGroups
//   const levelGroupsQueries = useQueries({
//     queries: rawLevelsData.map((level: any) => ({
//       queryKey: ["approval-level-groups", level.id],
//       queryFn: async () => {
//         const res = await getApprovalLevelsbyIdAction({ id: level.id });
//         if (!res.success || !res.data) return [];
        
//         // Target res.data.approvalLevelGroups
//         const groups = res.data?.approvalLevelGroups || res.data || [];
//         const groupList = Array.isArray(groups) ? groups : [];

//         // Filter out nested groups marked as deleted
//         return groupList.filter((g: any) => g.isDeleted !== true);
//       },
//       enabled: !!level.id,
//     })),
//   });

//   // 3. Extract unique approvalGroupId strings
//   const uniqueGroupIds = useMemo(() => {
//     const ids = new Set<string>();

//     levelGroupsQueries.forEach((query) => {
//       if (query.data && Array.isArray(query.data)) {
//         query.data.forEach((groupRef: any) => {
//           if (groupRef.approvalGroupId) {
//             ids.add(groupRef.approvalGroupId);
//           }
//         });
//       }
//     });

//     return Array.from(ids);
//   }, [levelGroupsQueries]);

//   // 4. Resolve group metadata
//   const groupDetailsQueries = useQueries({
//     queries: uniqueGroupIds.map((approvalGroupId) => ({
//       queryKey: ["approval-group-by-id", approvalGroupId],
//       queryFn: async () => {
//         const res = await getApprovalGroupsbyIdAction({ id: approvalGroupId });
//         if (!res.success || !res.data) return null;
        
//         // Ignore group details if soft-deleted
//         if (res.data.isDeleted === true) return null;

//         return {
//           id: approvalGroupId,
//           data: res.data,
//         };
//       },
//       enabled: !!approvalGroupId,
//       staleTime: 5 * 60 * 1000,
//     })),
//   });

//   // 5. Build lookup map: approvalGroupId -> Group Name
//   const groupNamesMap = useMemo(() => {
//     const map: Record<string, string> = {};

//     groupDetailsQueries.forEach((query) => {
//       if (query.data?.data) {
//         const g = query.data.data as any;
//         const id = query.data.id;
//         map[id] = g.name || g.groupName || "Unnamed Group";
//       }
//     });

//     return map;
//   }, [groupDetailsQueries]);

//   // 6. Assemble final UI items with resolved names
//   const items: ApprovalLevelItem[] = useMemo(() => {
//     return rawLevelsData
//       .filter((level: any) => level.isDeleted !== true)
//       .map((level: any, index: number) => {
//         const levelId = level.id || level._id || "N/A";
//         const rawLevelGroups = levelGroupsQueries[index]?.data || [];

//         const groups: GroupItem[] = rawLevelGroups
//           .filter((gRef: any) => gRef.isDeleted !== true)
//           .map((gRef: any) => {
//             const groupId = gRef.approvalGroupId || "";
//             const resolvedName = groupNamesMap[groupId] || "Loading Group Name...";

//             return {
//               id: groupId || gRef.id,
//               name: resolvedName,
//               // Guaranteed number type to fix ApprovalLevelBlueprint mismatch
//               level: Number(gRef.level ?? level.levelType ?? 1),
//             };
//           });

//         return {
//           id: levelId,
//           levelType: level.levelType ? `Level ${level.levelType}` : "Level 1",
//           groups,
//         };
//       });
//   }, [rawLevelsData, levelGroupsQueries, groupNamesMap]);

//   const isLevelGroupsLoading = levelGroupsQueries.some((q) => q.isLoading);
//   const isGroupDetailsLoading = groupDetailsQueries.some((q) => q.isLoading);
//   const isLoading =
//     isUserLoading ||
//     isLevelsLoading ||
//     isLevelGroupsLoading ||
//     isGroupDetailsLoading;

//   // Real Delete Action Execution
//   const handleDelete = async () => {
//     if (!activeDeleteRow || !organizationId) return;
//     setIsActionPending(true);

//     try {
//       const res = await deleteApprovalLevel({
//         id: activeDeleteRow.id,
//         organizationId,
//       });

//       if (res.success) {
//         setActiveDeleteRow(null);
//         await refetchLevels();
//       } else {
//         alert(res.message || "Failed to delete approval level.");
//       }
//     } catch (err: any) {
//       console.error("Failed to delete approval level:", err);
//       alert("An unexpected error occurred while deleting.");
//     } finally {
//       setIsActionPending(false);
//     }
//   };

//   return (
//     <div className="w-full max-w-6xl mx-auto p-6 bg-white border border-gray-100 rounded-2xl shadow-xs space-y-6">
      
//       {/* Header Module Bar Control */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-50 pb-5">
//         <div>
//           <h1 className="text-xl font-bold text-gray-900 tracking-tight">Approval Levels</h1>
//           <p className="text-xs text-gray-500 mt-0.5">
//             View, configure, and manage system fallback approval level sequences.
//           </p>
//         </div>
//         <button
//           type="button"
//           disabled={!organizationId}
//           onClick={() => setActiveCreateModal(true)}
//           className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all whitespace-nowrap disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
//         >
//           <Plus size={14} /> Create Approval Level
//         </button>
//       </div>

//       {/* Structured Data Matrix Component */}
//       {isLoading ? (
//         <div className="py-20 flex flex-col items-center justify-center gap-3 text-gray-400">
//           <Loader2 className="w-6 h-6 animate-spin text-black" />
//           <p className="text-xs font-medium">Resolving approval group names...</p>
//         </div>
//       ) : !organizationId ? (
//         <div className="py-16 text-center border border-dashed rounded-xl border-gray-200 text-gray-500 text-xs font-medium">
//           No active organization context found. Please confirm environment setup.
//         </div>
//       ) : items.length === 0 ? (
//         <div className="py-16 text-center border border-dashed rounded-xl border-gray-200">
//           <p className="text-sm text-gray-400 font-medium">No configuration layers assigned yet.</p>
//         </div>
//       ) : (
//         <div className="border border-gray-100 rounded-xl overflow-hidden bg-white shadow-xs">
//           <table className="w-full text-left border-collapse">
//             <thead>
//               <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 tracking-wider uppercase border-b border-gray-100">
//                 <th className="py-3.5 px-4 w-24">ID</th>
//                 <th className="py-3.5 px-4 w-48">Level Type</th>
//                 <th className="py-3.5 px-4">Assigned Workflow Groups</th>
//                 <th className="py-3.5 px-4 text-center w-28">Actions</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
//               {items.map((row) => (
//                 <tr key={row.id} className="hover:bg-gray-50/40 transition-colors">
//                   <td className="py-4 px-4 font-bold text-gray-900 select-all max-w-[100px] truncate" title={row.id}>
//                     {row.id}
//                   </td>
//                   <td className="py-4 px-4 font-semibold text-gray-700">{row.levelType}</td>
//                   <td className="py-4 px-4">
//                     {row.groups.length > 0 ? (
//                       <div className="flex flex-wrap gap-1.5">
//                         {row.groups.map((g, idx) => (
//                           <span
//                             key={g.id || idx}
//                             className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md font-medium text-[11px]"
//                           >
//                             {g.name}
//                           </span>
//                         ))}
//                       </div>
//                     ) : (
//                       <span className="text-gray-400 italic text-[11px]">No groups linked</span>
//                     )}
//                   </td>
//                   <td className="py-4 px-4">
//                     <div className="flex items-center justify-center gap-2">
//                       <button
//                         type="button"
//                         onClick={() => setActiveUpdateRow(row)}
//                         className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent hover:border-black transition-colors"
//                         title="Edit Configuration"
//                       >
//                         <Pencil size={13} />
//                       </button>
//                       <button
//                         type="button"
//                         onClick={() => setActiveDeleteRow(row)}
//                         className="p-2 text-gray-400 hover:text-white hover:bg-black rounded-lg border border-transparent hover:border-black transition-colors"
//                         title="Delete Level"
//                       >
//                         <Trash2 size={13} />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* Modals */}
//       {activeCreateModal && (
//         <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
//           <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
//             <button
//               type="button"
//               onClick={() => setActiveCreateModal(false)}
//               className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
//             >
//               &times;
//             </button>
//             <div className="p-1">
//               <AddApprovalLevel
//                 onSuccessClose={() => {
//                   setActiveCreateModal(false);
//                   refetchLevels();
//                 }}
//               />
//             </div>
//           </div>
//         </div>
//       )}

//       {activeUpdateRow && (
//         <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
//           <div className="bg-white rounded-2xl w-full max-w-md shadow-xl border overflow-hidden relative">
//             <button
//               type="button"
//               onClick={() => setActiveUpdateRow(null)}
//               className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
//             >
//               &times;
//             </button>
//             <div className="p-1">
//               <UpdateApprovalLevel
//                 levelData={activeUpdateRow}
//                 onSuccessClose={() => {
//                   setActiveUpdateRow(null);
//                   refetchLevels();
//                 }}
//               />
//             </div>
//           </div>
//         </div>
//       )}

//       {activeDeleteRow && (
//         <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
//           <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 space-y-4 border animate-in zoom-in-95 duration-150">
//             <div>
//               <h3 className="text-base font-bold text-gray-900">Confirm Structural Deletion</h3>
//               <p className="text-xs text-gray-500 mt-1">
//                 Are you sure you want to delete the approval level rule configuration for{" "}
//                 <span className="font-bold text-black">"{activeDeleteRow.levelType}"</span>? This step cannot be automatically undone.
//               </p>
//             </div>

//             <div className="flex gap-2 justify-end pt-2">
//               <button
//                 type="button"
//                 disabled={isActionPending}
//                 onClick={() => setActiveDeleteRow(null)}
//                 className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-50 transition-colors disabled:opacity-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="button"
//                 disabled={isActionPending}
//                 onClick={handleDelete}
//                 className="px-4 py-2 bg-black hover:bg-gray-900 text-white text-xs font-bold rounded-xl transition-colors disabled:bg-gray-700 flex items-center gap-1.5"
//               >
//                 {isActionPending && <Loader2 size={12} className="animate-spin" />}
//                 Delete Layer
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//     </div>
//   );
// }

// // "use client";
// // import React, { useCallback } from "react";
// // import TableLayout from "../Tables/TableLayout";
// // import { getApprovalLevels } from "@/actions/approval-workflow/getApprovalLevels";
// // import { useSelector } from "react-redux";
// // import { RootState } from "@/redux/store";
// // import Modal from "../Modal";
// // import { Icon } from "@iconify/react/dist/iconify.js";
// // import AddApprovalLevel from "./Modals/AddApprovalLevel";
// // import { closeModal, showToast } from "@/utils";
// // import UpdateApprovalLevel from "./Modals/UpdateApprovalLevel";
// // import CustomButton from "../CustomButton";
// // import Loader from "../Loader";
// // import { useMutation } from "@tanstack/react-query";
// // import { deleteApprovalLevel } from "@/actions/approval-workflow/approvalLevel/deleteApprovalLevel";

// // export interface Group {
// //   id: string;
// //   name: string;
// // }

// // export interface ApprovalLevel {
// //   id: string;
// //   levelType: string;
// //   groups: {
// //     id: string;
// //     name: string;
// //     level: number;
// //   }[];
// // }

// // const APPROVAL_LEVEL_TABLE_HEAD = [
// //   { key: "id", title: "ID" },
// //   { key: "levelType", title: "Level Type" },
// //   {
// //     key: "groups",
// //     title: "Groups",
// //   },
// //   { key: "actions", title: "Actions" },
// // ];

// // const ApprovalLevel = () => {
// //   const { loggedInUser } = useSelector((state: RootState) => state.auth);

// //   const { mutate: deleteLevelMutation, isPending: isDeletingLevel } =
// //     useMutation({
// //       mutationFn: deleteApprovalLevel,
// //       onSuccess: (data) => {
// //         showToast("success", data.message);
// //       },
// //       onError: (error: Error) => {
// //         showToast("error", error.message);
// //       },
// //     });

// //   const renderApprovalLevelActions = useCallback(
// //     (row: ApprovalLevel, refetch: () => void) => {
// //       const handleDelete = () => {
// //         deleteLevelMutation(
// //           {
// //             organizationId: loggedInUser?.organizationId || "",
// //             id: row.id,
// //           },
// //           {
// //             onSuccess: () => {
// //               refetch();
// //               closeModal(`deleteLevel-${row.id}`);
// //             },
// //             onError: () => {
// //               closeModal(`deleteLevel-${row.id}`);
// //             },
// //           },
// //         );
// //       };

// //       return (
// //         <>
// //           <section className="flex items-center gap-3 justify-center">
// //             <Modal
// //               useIcon
// //               modalIcon="carbon:edit"
// //               modalIconStyle="w-5 h-5 text-grey-500 cursor-pointer hover:text-warning-400"
// //               modalId={`updateLevel-${row.id}`}
// //               modalTitle={`Update Level`}
// //               hasCloseButton
// //               modalToolTip="Update Level"
// //               modalContent={
// //                 <UpdateApprovalLevel
// //                   refetch={refetch}
// //                   modalId={`updateLevel-${row.id}`}
// //                   levelData={row}
// //                 />
// //               }
// //             />

// //             <Modal
// //               useIcon
// //               modalIcon={"mingcute:delete-2-line"}
// //               modalIconStyle="w-5 h-5 text-grey-500 cursor-pointer hover:text-error-600"
// //               modalId={`deleteLevel-${row.id}`}
// //               modalTitle={`Delete Level?`}
// //               modalContent={
// //                 <>
// //                   <p className="text-lg">
// //                     This will delete the
// //                     <span className="font-semibold text-primary-600">
// //                       {""} {row.levelType}
// //                     </span>{" "}
// //                     approval
// //                   </p>
// //                   <div className="flex items-center justify-center gap-4 p-4">
// //                     <div className="w-36">
// //                       <CustomButton
// //                         onClick={handleDelete}
// //                         disabled={isDeletingLevel}
// //                         style={isDeletingLevel ? "bg-grey" : ""}
// //                         buttonTitle={
// //                           isDeletingLevel ? (
// //                             <Loader
// //                               width={15}
// //                               height={15}
// //                               bodyStyle="bg-transparent"
// //                             />
// //                           ) : (
// //                             "Delete Level"
// //                           )
// //                         }
// //                       />
// //                     </div>

// //                     <button
// //                       className="btn btn-outline w-36 rounded-md"
// //                       onClick={() => closeModal(`deleteLevel-${row.id}`)}
// //                     >
// //                       Cancel
// //                     </button>
// //                   </div>
// //                 </>
// //               }
// //               hasCloseButton
// //               modalToolTip="Delete Level"
// //             />
// //           </section>
// //         </>
// //       );
// //     },
// //     [deleteLevelMutation, isDeletingLevel, loggedInUser?.organizationId],
// //   );

// //   const PageAction = (refetch: () => void) => (
// //     <>
// //       <Modal
// //         modalIcon={"mingcute:add-line"}
// //         modalIconStyle="w-5 h-5"
// //         modalId={`createApprovalLevel`}
// //         modalTitle={
// //           <div className="flex items-center gap-3">
// //             <Icon icon="lets-icons:check-ring-round" />
// //             <h3 className="font-bold text-2xl text-left">
// //               Create Approval Level
// //             </h3>
// //           </div>
// //         }
// //         modalContent={
// //           <>
// //             <AddApprovalLevel modalId="createApprovalLevel" refetch={refetch} />
// //           </>
// //         }
// //         hasCloseButton
// //         modalToolTip="Create Approval Level"
// //         buttonText="Create Approval Level"
// //       />
// //     </>
// //   );

// //   return (
// //     <>
// //       <main>
// //         <TableLayout
// //           hasPadding
// //           hasFilters={false}
// //           bodyTitleAction={PageAction}
// //           title="Approval Levels"
// //           bodyDescription="View and manage approval levels"
// //           subTitle="Available Approval Levels"
// //           subTitleIcon={"hugeicons:text-check"}
// //           queryKey="getApprovalLevels"
// //           queryFn={getApprovalLevels}
// //           tableHead={APPROVAL_LEVEL_TABLE_HEAD}
// //           refreshData={false}
// //           organizationId={loggedInUser?.organizationId}
// //           renderActions={renderApprovalLevelActions}
// //         />
// //       </main>
// //     </>
// //   );
// // };

// // export default ApprovalLevel;
