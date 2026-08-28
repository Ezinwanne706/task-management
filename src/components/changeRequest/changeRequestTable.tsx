// src/components/changeRequest/changeRequestTable.tsx
"use client";

import React, { useState, useEffect } from "react";
import {
  ListFilter,
  Plus,
  MoreVertical,
  Flag,
  ClipboardList,
  Loader2,
  X,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

import ChangeRequestUpdateModal from "./updateForm";
import ChangeRequestDetailsModal from "./changeRequestDetails";
import { getChangeRequests } from "@/actions/change-request/getChangeRequests";

import {
  getEmptyFilterMessage,
  mapApiDataToTableData,
  getMockData,
  buildFilterParams,
} from "./utils";
import {
  downloadChangeRequestCSV,
  downloadChangeRequestPDF,
} from "./downloads";

type FilterState = {
  approvalStatus?: string;
  likelihoodOfRisk?: string;
  riskValue?: string;
  search?: string;
  projectId?: string;
  fromDate?: string;
  toDate?: string;
};

type ChangeRequestItem = {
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

export default function ChangeRequestTable() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"all" | "my">("all");
  const [requests, setRequests] = useState<ChangeRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<ChangeRequestItem | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({});
  const [tempFilters, setTempFilters] = useState<FilterState>({});
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  const fetchChangeRequests = async (overrideFilters?: FilterState) => {
    setLoading(true);
    setError(null);
    const activeFilters = overrideFilters ?? filters;

    try {
      const params = buildFilterParams(filters, overrideFilters);
      const result = await getChangeRequests(params);

      if (
        result.success &&
        result.data?.items &&
        result.data.items.length > 0
      ) {
        setRequests(mapApiDataToTableData(result.data.items));
      } else if (result.success && result.data?.items?.length === 0) {
        setRequests([]);
        const msg = getEmptyFilterMessage(activeFilters);
        toast(msg.title, { icon: "📋" });
      } else {
        let mockData = getMockData();

        if (activeFilters.approvalStatus) {
          mockData = mockData.filter(
            (item) =>
              item.approvalStatus.toLowerCase() ===
              activeFilters.approvalStatus?.toLowerCase(),
          );
        }
        if (activeFilters.likelihoodOfRisk) {
          mockData = mockData.filter(
            (item) =>
              item.likelihoodOfRisk?.toUpperCase() ===
              activeFilters.likelihoodOfRisk?.toUpperCase(),
          );
        }
        if (activeFilters.search) {
          const q = activeFilters.search.toLowerCase();
          mockData = mockData.filter(
            (item) =>
              item.projectName?.toLowerCase().includes(q) ||
              item.id?.toLowerCase().includes(q) ||
              item.typeOfChange?.toLowerCase().includes(q),
          );
        }

        setRequests(mockData);
        if (mockData.length === 0) {
          const msg = getEmptyFilterMessage(activeFilters);
          toast(msg.title, { icon: "📋" });
        }
      }
    } catch {
      setError("Failed to load change requests. Please try again.");
      setRequests(getMockData());
      toast.error("Using offline data. API may be unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChangeRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilters = () => {
    const newFilters = { ...tempFilters };
    setFilters(newFilters);
    setIsFilterApplied(Object.values(newFilters).some(Boolean));
    setIsFilterOpen(false);
    fetchChangeRequests(newFilters);
  };

  const clearFilters = () => {
    setFilters({});
    setTempFilters({});
    setIsFilterApplied(false);
    setIsFilterOpen(false);
    fetchChangeRequests({});
    toast.success("Filters cleared");
  };

  const removeFilter = (key: keyof FilterState) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
    setTempFilters(newFilters);
    if (Object.keys(newFilters).length === 0) setIsFilterApplied(false);
    fetchChangeRequests(newFilters);
  };

  const displayedRequests = requests.filter((req) => {
    if (activeTab === "my") return req.requestedBy.isCurrentUser;
    return true;
  });

  const emptyMessage = getEmptyFilterMessage(filters);

  const handleOpenDetails = (row: ChangeRequestItem) => {
    setSelectedRequest(row);
    setIsDetailsModalOpen(true);
    setActiveActionId(null);
  };

  const handleEditRequest = (row: ChangeRequestItem) => {
    router.push(`/dashboard/changeRequest/edit/${row.id}`);
    setActiveActionId(null);
  };

  const handleRefresh = () => {
    fetchChangeRequests();
    toast.success("Refreshing change requests...");
  };

  const renderFilterChips = () => {
    const active = Object.entries(filters).filter(([, v]) => v);
    if (active.length === 0) return null;

    const labels: Record<string, string> = {
      approvalStatus: "Status",
      likelihoodOfRisk: "Risk Level",
      riskValue: "Risk Value",
      search: "Search",
      projectId: "Project",
      fromDate: "From Date",
      toDate: "To Date",
    };

    return (
      <div className="flex flex-wrap items-center gap-2 mt-2">
        <span className="text-xs font-medium text-gray-500">Active filters:</span>
        {active.map(([key, value]) => (
          <span
            key={key}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 rounded-full bg-blue-50"
          >
            {labels[key] || key}: {String(value)}
            <button
              type="button"
              onClick={() => removeFilter(key as keyof FilterState)}
              className="text-blue-400 hover:text-blue-600"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-medium text-red-500 hover:text-red-700"
        >
          Clear all
        </button>
      </div>
    );
  };

  return (
    <div className="relative w-full p-6 mx-auto space-y-6 bg-white max-w-7xl rounded-2xl">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="p-2 text-blue-600 border border-gray-100 bg-gray-50 rounded-xl">
            <ClipboardList size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-900">
            Change Request
          </h1>
          {!loading && (
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              {displayedRequests.length}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
            Refresh
          </button>

          {/* Filter dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 border rounded-xl text-xs font-bold transition-colors ${
                isFilterApplied
                  ? "bg-blue-50 border-blue-300 text-blue-600"
                  : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
              }`}
            >
              <ListFilter
                size={14}
                className={isFilterApplied ? "text-blue-500" : "text-gray-500"}
              />
              Filter
              {isFilterApplied && (
                <span className="w-2 h-2 bg-blue-500 rounded-full" />
              )}
              <ChevronDown
                size={14}
                className={`transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 z-50 p-4 mt-2 bg-white border border-gray-200 shadow-lg w-80 rounded-xl">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">Filters</h3>
                    <button type="button" onClick={() => setIsFilterOpen(false)}>
                      <X size={16} className="text-gray-400" />
                    </button>
                  </div>

                  <div>
                    <label className="block mb-1 text-xs font-medium text-gray-700">Search</label>
                    <input
                      type="text"
                      placeholder="Search by ID, project, or type..."
                      value={tempFilters.search || ""}
                      onChange={(e) =>
                        setTempFilters({ ...tempFilters, search: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block mb-1 text-xs font-medium text-gray-700">
                      Approval Status
                    </label>
                    <select
                      value={tempFilters.approvalStatus || ""}
                      onChange={(e) =>
                        setTempFilters({
                          ...tempFilters,
                          approvalStatus: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Statuses</option>
                      <option value="PENDING">Pending</option>
                      <option value="APPROVED">Approved</option>
                      <option value="DECLINED">Declined</option>
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 text-xs font-medium text-gray-700">
                      Risk Level
                    </label>
                    <select
                      value={tempFilters.likelihoodOfRisk || ""}
                      onChange={(e) =>
                        setTempFilters({
                          ...tempFilters,
                          likelihoodOfRisk: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Risks</option>
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block mb-1 text-xs font-medium text-gray-700">
                        From Date
                      </label>
                      <input
                        type="date"
                        value={tempFilters.fromDate || ""}
                        onChange={(e) =>
                          setTempFilters({
                            ...tempFilters,
                            fromDate: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-xs font-medium text-gray-700">
                        To Date
                      </label>
                      <input
                        type="date"
                        value={tempFilters.toDate || ""}
                        onChange={(e) =>
                          setTempFilters({
                            ...tempFilters,
                            toDate: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-4 py-2 text-xs font-medium text-gray-600"
                    >
                      Clear All
                    </button>
                    <button
                      type="button"
                      onClick={applyFilters}
                      className="flex-1 px-4 py-2 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsUpdateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl"
          >
            Add Request Feedback
          </button>

          <Link href="/dashboard/changeRequest/requestForm">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl"
            >
              <Plus size={14} /> Create Request
            </button>
          </Link>
        </div>
      </div>

      {isFilterApplied && renderFilterChips()}

      {error && (
        <div className="flex items-center gap-2 px-4 py-2 border bg-amber-50 border-amber-200 rounded-xl">
          <span className="text-xs text-amber-700">{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center justify-between pb-1 border-b border-gray-100">
        <div className="flex gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`pb-3 relative ${
              activeTab === "all" ? "text-blue-600" : "text-gray-400"
            }`}
          >
            All Requests
            {activeTab === "all" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("my")}
            className={`pb-3 relative ${
              activeTab === "my" ? "text-blue-600" : "text-gray-400"
            }`}
          >
            My Requests
            {activeTab === "my" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
        </div>
        {loading && (
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Loader2 size={12} className="animate-spin" /> Loading...
          </span>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
        </div>
      )}

      {!loading && (
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="text-xs font-semibold text-gray-400 border-b border-gray-100">
                <th className="py-4 px-4 w-[25%] uppercase text-[11px]">Project Name</th>
                <th className="py-4 px-4 w-[18%] uppercase text-[11px]">Request By</th>
                <th className="py-4 px-4 w-[15%] uppercase text-[11px]">Change Status</th>
                <th className="py-4 px-4 w-[15%] uppercase text-[11px]">Approval Status</th>
                <th className="py-4 px-4 w-[15%] uppercase text-[11px]">Date Created</th>
                <th className="py-4 px-4 w-[12%] text-center uppercase text-[11px]">Actions</th>
              </tr>
            </thead>
            <tbody className="text-xs text-gray-800 divide-y divide-gray-50">
              {displayedRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2 px-4">
                      <ClipboardList size={32} className="text-gray-300" />
                      <p className="font-medium text-gray-600">{emptyMessage.title}</p>
                      <p className="text-xs">{emptyMessage.subtitle}</p>
                      {isFilterApplied && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-2 text-xs font-semibold text-blue-600"
                        >
                          Clear all filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                displayedRequests.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/30">
                    <td className="py-3.5 px-4 font-bold text-gray-900 max-w-[220px] truncate">
                      {row.projectName}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-100 border flex items-center justify-center font-bold text-[9px] text-gray-600">
                          {row.requestedBy.avatar}
                        </div>
                        <span className="font-semibold text-gray-700">
                          {row.requestedBy.name}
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
                          <div className="absolute z-19 w-33 py-1 mt-1 bg-white border border-gray-100 rounded-lg shadow-md right-4 text-left">
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left"
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditRequest(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                            >
                              Edit Request
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                downloadChangeRequestCSV(row);
                                setActiveActionId(null);
                              }}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-xs font-semibold text-left border-t border-gray-100"
                            >
                              Download as CSV
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                downloadChangeRequestPDF(row);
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
      )}

      <ChangeRequestUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedRequest(null);
        }}
      />

      <ChangeRequestDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedRequest(null);
        }}
        requestId={selectedRequest?.id || null}
      />
    </div>
  );
}