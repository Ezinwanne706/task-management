// src/components/changeRequest/ChangeRequestDataTable.tsx
"use client";

import { Flag, ClipboardList, MoreVertical } from "lucide-react";
import {
  downloadChangeRequestCSV,
  downloadChangeRequestPDF,
} from "./downloads";

export type TableRow = {
  id: string;
  projectName: string;
  requestedBy: {
    name: string;
    avatar: string;
    isCurrentUser: boolean;
  };
  changeStatus: string;
  approvalStatus: string;
  dateCreated: string;
  typeOfChange?: string;
  likelihoodOfRisk?: string;
};

interface ChangeRequestDataTableProps {
  rows: TableRow[];
  emptyTitle: string;
  emptySubtitle: string;
  showClearFilters: boolean;
  onClearFilters: () => void;
  activeActionId: string | null;
  setActiveActionId: (id: string | null) => void;
  onViewDetails: (row: TableRow) => void;
  onEdit: (row: TableRow) => void;
  onViewFeedback: (row: TableRow) => void;
  onEditFeedback: (row: TableRow) => void;
}

export default function ChangeRequestDataTable({
  rows,
  emptyTitle,
  emptySubtitle,
  showClearFilters,
  onClearFilters,
  activeActionId,
  setActiveActionId,
  onViewDetails,
  onEdit,
  onViewFeedback,
  onEditFeedback,
}: ChangeRequestDataTableProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[800px]">
        <thead>
          <tr className="text-xs font-semibold text-gray-400 border-b border-gray-100">
            <th className="py-4 px-4 w-[25%] uppercase text-[11px]">
              Project Name
            </th>
            <th className="py-4 px-4 w-[18%] uppercase text-[11px]">
              Request By
            </th>
            <th className="py-4 px-4 w-[15%] uppercase text-[11px]">
              Change Status
            </th>
            <th className="py-4 px-4 w-[15%] uppercase text-[11px]">
              Approval Status
            </th>
            <th className="py-4 px-4 w-[15%] uppercase text-[11px]">
              Date Created
            </th>
            <th className="py-4 px-4 w-[12%] text-center uppercase text-[11px]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="text-xs text-gray-800 divide-y divide-gray-50">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-gray-400">
                <div className="flex flex-col items-center gap-2 px-4">
                  <ClipboardList size={32} className="text-gray-300" />
                  <p className="font-medium text-gray-600">{emptyTitle}</p>
                  <p className="text-xs">{emptySubtitle}</p>
                  {showClearFilters && (
                    <button
                      type="button"
                      onClick={onClearFilters}
                      className="mt-2 text-xs font-semibold text-blue-600"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50/30">
                <td className="py-3.5 px-4 font-bold text-gray-900 max-w-[220px] truncate">
                  {row.projectName}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-100 border flex items-center justify-center font-bold text-[9px] text-gray-600">
                      {row.requestedBy?.avatar || "U"}
                    </div>
                    <span className="font-semibold text-gray-700">
                      {row.requestedBy?.name || "—"}
                    </span>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                      row.changeStatus === "High"
                        ? "bg-red-50 text-red-600 border-red-100"
                        : row.changeStatus === "Mid"
                          ? "bg-amber-50 text-amber-600 border-amber-100"
                          : "bg-green-50 text-green-600 border-green-100"
                    }`}
                  >
                    <Flag size={11} fill="currentColor" /> {row.changeStatus}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold border min-w-[76px] text-center ${
                      row.approvalStatus === "Approved"
                        ? "bg-green-50/60 text-green-600 border-green-200"
                        : row.approvalStatus === "Declined"
                          ? "bg-red-50/60 text-red-500 border-red-200"
                          : "bg-amber-50/60 text-amber-500 border-amber-200"
                    }`}
                  >
                    {row.approvalStatus}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-semibold text-gray-600">
                  {row.dateCreated}
                </td>
                <td className="py-3.5 px-4 relative text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveActionId(
                        activeActionId === row.id ? null : row.id,
                      )
                    }
                    className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"
                  >
                    <MoreVertical size={14} />
                  </button>

                  {activeActionId === row.id && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setActiveActionId(null)}
                      />
                      <div className="absolute z-20 w-48 py-1 mt-1 bg-white border border-gray-100 rounded-lg shadow-md right-4 text-left">
                        <button
                          type="button"
                          onClick={() => onViewDetails(row)}
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                        >
                          Edit Request
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewFeedback(row)}
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                        >
                          View Feedback
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditFeedback(row)}
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                        >
                          Edit Feedback
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            downloadChangeRequestCSV(row as any);
                            setActiveActionId(null);
                          }}
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                        >
                          Download as CSV
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void downloadChangeRequestPDF(row as any);
                            setActiveActionId(null);
                          }}
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                        >
                          Download as PDF
                        </button>
                      </div>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}