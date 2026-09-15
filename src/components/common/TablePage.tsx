// "use client";

// import React, { ReactNode, useMemo, useState } from "react";
// import { Search, Loader2, Inbox } from "lucide-react";
// import CustomTable, { Column } from "@/components/change-request/CustomTable";



// export interface TablePageAction {
//     label: string;
//     onClick: () => void;
//     icon?: ReactNode;
//     variant?: "primary" | "secondary";
// }

// interface TablePageProps<T> {
//     // Page chrome
//     title: string;
//     description?: string;
//     primaryAction?: TablePageAction;
//     secondaryActions?: TablePageAction[];
//     // Rendered directly below the title/search row, above the table.
//     // Useful for a tab strip, counter badge, or other sub-header content
//     // that needs to appear after the page title but before the rows.
//     headerExtra?: ReactNode;
//     // Rendered in the header row, immediately before the search box.
//     // Useful for a filter dropdown that should sit to the left of search.
//     filterSlot?: ReactNode;

//     // Table data
//     data: T[];
//     columns: Column<T>[];
//     rowKey: (row: T) => string;

//     // Search — if onSearch is provided, search is treated as server-side
//     // (you own filtering the `data` you pass in). If omitted, TablePage
//     // filters `data` client-side using `searchKeys` or `filterFn`.
//     searchable?: boolean;
//     searchPlaceholder?: string;
//     onSearch?: (query: string) => void;
//     searchKeys?: (keyof T)[];
//     filterFn?: (row: T, query: string) => boolean;

//     // Row selection
//     selectable?: boolean;
//     selectedIds?: Set<string>;
//     onSelectionChange?: (ids: Set<string>) => void;

//     // States
//     isLoading?: boolean;
//     loadingText?: string;
//     emptyTitle?: string;
//     emptyDescription?: string;
//     emptyIcon?: ReactNode;

//     // Pagination (passed through to CustomTable)
//     currentPage?: number;
//     hasNextPage?: boolean;
//     onPageChange?: (newPage: number) => void;

//     // Row actions (passed through to CustomTable — adds a trailing "..." Edit/Delete column)
//     onEdit?: (row: T) => void;
//     onDelete?: (row: T) => void;
//     editLabel?: string;
//     deleteLabel?: string;
// }

// export default function TablePage<T>({
//     title,
//     description,
//     primaryAction,
//     secondaryActions = [],
//     headerExtra,
//     filterSlot,
//     data,
//     columns,
//     rowKey,
//     searchable = false,
//     searchPlaceholder = "Search...",
//     onSearch,
//     searchKeys,
//     filterFn,
//     selectable = false,
//     selectedIds,
//     onSelectionChange,
//     isLoading = false,
//     loadingText = "Loading...",
//     emptyTitle = "No results found",
//     emptyDescription = "There's nothing to show here yet.",
//     emptyIcon,
//     currentPage,
//     hasNextPage,
//     onPageChange,
//     onEdit,
//     onDelete,
//     editLabel,
//     deleteLabel,
// }: TablePageProps<T>) {
//     const [query, setQuery] = useState("");
//     const [internalSelected, setInternalSelected] = useState<Set<string>>(
//         new Set()
//     );

//     const activeSelected = selectedIds ?? internalSelected;
//     const setActiveSelected = onSelectionChange ?? setInternalSelected;

//     const handleSearchChange = (value: string) => {
//         setQuery(value);
//         onSearch?.(value);
//     };

//     // Client-side filtering — only applies when the caller hasn't taken
//     // ownership of search via onSearch (i.e. server-side search).
//     const visibleData = useMemo(() => {
//         if (!searchable || onSearch || !query.trim()) return data;

//         const q = query.trim().toLowerCase();

//         return data.filter((row) => {
//             if (filterFn) return filterFn(row, q);

//             const keys = searchKeys ?? (Object.keys(row as object) as (keyof T)[]);
//             return keys.some((key) => {
//                 const value = row[key];
//                 return value != null && String(value).toLowerCase().includes(q);
//             });
//         });
//     }, [data, query, searchable, onSearch, filterFn, searchKeys]);

//     const toggleRow = (id: string) => {
//         const next = new Set(activeSelected);
//         next.has(id) ? next.delete(id) : next.add(id);
//         setActiveSelected(next);
//     };

//     const toggleAll = () => {
//         if (activeSelected.size === visibleData.length) {
//             setActiveSelected(new Set());
//         } else {
//             setActiveSelected(new Set(visibleData.map(rowKey)));
//         }
//     };

//     // Inject a selection checkbox column when `selectable` is on, without
//     // forcing every caller to define it themselves.
//     const effectiveColumns: Column<T>[] = useMemo(() => {
//         if (!selectable) return columns;

//         const selectionColumn: Column<T> = {
//             key: "__select__",
//             header: (
//                 <input
//                     type="checkbox"
//                     className="h-4 w-4 rounded border-gray-100 accent-black"
//                     checked={
//                         visibleData.length > 0 &&
//                         activeSelected.size === visibleData.length
//                     }
//                     onChange={toggleAll}
//                 />
//             ),
//             headerClassName: "w-10",
//             cellClassName: "w-10",
//             render: (_value, row) => (
//                 <input
//                     type="checkbox"
//                     className="h-4 w-4 rounded border-gray-100 accent-black"
//                     checked={activeSelected.has(rowKey(row))}
//                     onChange={() => toggleRow(rowKey(row))}
//                     onClick={(e) => e.stopPropagation()}
//                 />
//             ),
//         };

//         return [selectionColumn, ...columns];
//     }, [selectable, columns, visibleData, activeSelected]);

//     return (
//         <div className="w-full min-w-0 flex flex-col gap-4">
//             {/* Header */}
//             <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
//                 <div>
//                     <h1 className="text-[20px] font-semibold text-gray-900">
//                         {title}
//                     </h1>
//                     {description && (
//                         <p className="text-[13px] text-gray-400 mt-0.5">
//                             {description}
//                         </p>
//                     )}
//                 </div>

//                 {(searchable || primaryAction || secondaryActions.length > 0 || filterSlot) && (
//                     <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
//                         {filterSlot}

//                         {searchable && (
//                             <div className="relative w-full sm:w-auto sm:min-w-[240px]">
//                                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                                 <input
//                                     type="text"
//                                     value={query}
//                                     onChange={(e) => handleSearchChange(e.target.value)}
//                                     placeholder={searchPlaceholder}
//                                     className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-100 bg-white text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300"
//                                 />
//                             </div>
//                         )}

//                         {(primaryAction || secondaryActions.length > 0) && (
//                             <div className="flex items-center gap-2 w-full sm:w-auto">
//                                 {secondaryActions.map((action, i) => (
//                                     <button
//                                         key={i}
//                                         onClick={action.onClick}
//                                         className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-100 text-[13px] font-medium text-gray-900 hover:bg-gray-50 transition-colors"
//                                     >
//                                         {action.icon}
//                                         {action.label}
//                                     </button>
//                                 ))}
//                                 {primaryAction && (
//                                     <button
//                                         onClick={primaryAction.onClick}
//                                         className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-black text-white text-[13px] font-medium hover:opacity-90 transition-opacity w-full sm:w-auto whitespace-nowrap"
//                                     >
//                                         {primaryAction.icon}
//                                         {primaryAction.label}
//                                     </button>
//                                 )}
//                             </div>
//                         )}
//                     </div>
//                 )}
//             </div>

//             {headerExtra}

//             {/* Selection summary */}
//             {selectable && activeSelected.size > 0 && (
//                 <div className="flex items-center">
//                     <span className="text-[13px] text-gray-400">
//                         {activeSelected.size} selected
//                     </span>
//                 </div>
//             )}

//             {/* Body */}
//             {isLoading ? (
//                 <div className="w-full rounded-3xl border border-gray-100 bg-white flex flex-col items-center justify-center py-16 gap-2">
//                     <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
//                     <span className="text-[13px] text-gray-400">
//                         {loadingText}
//                     </span>
//                 </div>
//             ) : visibleData.length === 0 ? (
//                 <div className="w-full rounded-3xl border border-gray-100 bg-white flex flex-col items-center justify-center py-16 gap-2">
//                     {emptyIcon ?? <Inbox className="w-6 h-6 text-gray-400" />}
//                     <span className="text-[14px] font-medium text-gray-900">
//                         {emptyTitle}
//                     </span>
//                     {emptyDescription && (
//                     <span className="text-[13px] text-gray-400">
//                         {emptyDescription}
//                     </span>
//                     )}
//                 </div>
//             ) : (
//                 <CustomTable
//                     data={visibleData}
//                     columns={effectiveColumns}
//                     rowKey={rowKey}
//                     selectedIds={activeSelected}
//                     currentPage={currentPage}
//                     hasNextPage={hasNextPage}
//                     onPageChange={onPageChange}
//                     onEdit={onEdit}
//                     onDelete={onDelete}
//                     editLabel={editLabel}
//                     deleteLabel={deleteLabel}
//                 />
//             )}
//         </div>
//     );
// }