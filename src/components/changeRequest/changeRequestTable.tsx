// src/components/changeRequest/changeRequestTable.tsx
"use client";

import React, { useState, useEffect } from "react";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

import ChangeRequestUpdateModal from "./updateForm";
import ChangeRequestDetailsModal from "./changeRequestDetails";
import ChangeRequestFeedbackModal, {
  type FeedbackModalMode,
} from "./ChangeRequestFeedbackModal";
import ChangeRequestHeader from "./ChangeRequestHeader";
import {
  ChangeRequestFilterDropdown,
  ChangeRequestFilterChips,
  type FilterState,
} from "./ChangeRequestFilterPanel";
import ChangeRequestDataTable, {
  type TableRow,
} from "./ChangeRequestDataTable";
import { getChangeRequests } from "@/actions/change-request/getChangeRequests";
import {
  getEmptyFilterMessage,
  mapApiDataToTableData,
  buildFilterParams,
} from "./utils";

const PAGE_SIZE = 20;

export default function ChangeRequestTable() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"all" | "my">("all");
  const [requests, setRequests] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TableRow | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({});
  const [tempFilters, setTempFilters] = useState<FilterState>({});
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState<FeedbackModalMode>("view");
  const [feedbackRequestId, setFeedbackRequestId] = useState<string | null>(
    null,
  );

  const fetchChangeRequests = async (
    overrideFilters?: FilterState,
    page: number = currentPage,
  ) => {
    setLoading(true);
    setError(null);
    const activeFilters = overrideFilters ?? filters;

    try {
      const params = buildFilterParams(filters, overrideFilters, {
        currentPage: page,
        pageSize: PAGE_SIZE,
      });
      const result = await getChangeRequests(params);

      if (result.success && Array.isArray(result.data?.items)) {
        const mapped = mapApiDataToTableData(
          result.data.items,
        ) as unknown as TableRow[];
        setRequests(mapped);
        setTotalPages(result.data.totalPages || 1);
        setTotalItems(result.data.total ?? mapped.length);
        setCurrentPage(result.data.currentPage || page);

        if (mapped.length === 0) {
          const msg = getEmptyFilterMessage(activeFilters);
          toast(msg.title, { icon: "📋" });
        }
      } else {
        setRequests([]);
        setTotalPages(1);
        setTotalItems(0);
        setError(result.message || "Failed to load change requests.");
        toast.error(result.message || "Failed to load change requests.");
      }
    } catch {
      setRequests([]);
      setTotalPages(1);
      setTotalItems(0);
      setError("Failed to load change requests. Please try again.");
      toast.error("Failed to load change requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChangeRequests(undefined, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyFilters = () => {
    const newFilters = { ...tempFilters };
    setFilters(newFilters);
    setIsFilterApplied(Object.values(newFilters).some(Boolean));
    setIsFilterOpen(false);
    setCurrentPage(1);
    fetchChangeRequests(newFilters, 1);
  };

  const clearFilters = () => {
    setFilters({});
    setTempFilters({});
    setIsFilterApplied(false);
    setIsFilterOpen(false);
    setCurrentPage(1);
    fetchChangeRequests({}, 1);
    toast.success("Filters cleared");
  };

  const removeFilter = (key: keyof FilterState) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
    setTempFilters(newFilters);
    if (Object.keys(newFilters).length === 0) setIsFilterApplied(false);
    setCurrentPage(1);
    fetchChangeRequests(newFilters, 1);
  };

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    fetchChangeRequests(undefined, page);
  };

  const displayedRequests = requests.filter((req) => {
    if (activeTab === "my") return req.requestedBy?.isCurrentUser === true;
    return true;
  });

  const emptyMessage =
    activeTab === "my" &&
    displayedRequests.length === 0 &&
    requests.length > 0
      ? {
          title: "No change requests created by you",
          subtitle: "Requests you create will appear here",
        }
      : getEmptyFilterMessage(filters);

  return (
    <div className="relative w-full p-6 mx-auto space-y-6 bg-white max-w-7xl rounded-2xl">
      <ChangeRequestHeader
        count={totalItems}
        loading={loading}
        isFilterApplied={isFilterApplied}
        isFilterOpen={isFilterOpen}
        onRefresh={() => {
          fetchChangeRequests(undefined, currentPage);
          toast.success("Refreshing change requests...");
        }}
        onToggleFilter={() => setIsFilterOpen(!isFilterOpen)}
        onAddFeedback={() => setIsUpdateModalOpen(true)}
        filterPanel={
          <ChangeRequestFilterDropdown
            isOpen={isFilterOpen}
            tempFilters={tempFilters}
            setTempFilters={setTempFilters}
            onClose={() => setIsFilterOpen(false)}
            onApply={applyFilters}
            onClear={clearFilters}
          />
        }
      />

      {isFilterApplied && (
        <ChangeRequestFilterChips
          filters={filters}
          onRemove={removeFilter}
          onClear={clearFilters}
        />
      )}

      {error && (
        <div className="flex items-center gap-2 px-4 py-2 border bg-amber-50 border-amber-200 rounded-xl">
          <span className="text-xs text-amber-700">{error}</span>
        </div>
      )}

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
        <>
          <ChangeRequestDataTable
            rows={displayedRequests}
            emptyTitle={emptyMessage.title}
            emptySubtitle={emptyMessage.subtitle}
            showClearFilters={isFilterApplied}
            onClearFilters={clearFilters}
            activeActionId={activeActionId}
            setActiveActionId={setActiveActionId}
            onViewDetails={(row) => {
              setSelectedRequest(row);
              setIsDetailsModalOpen(true);
              setActiveActionId(null);
            }}
            onEdit={(row) => {
              router.push(`/dashboard/changeRequest/edit/${row.id}`);
              setActiveActionId(null);
            }}
            onViewFeedback={(row) => {
              setFeedbackRequestId(row.id);
              setFeedbackMode("view");
              setFeedbackOpen(true);
              setActiveActionId(null);
            }}
            onEditFeedback={(row) => {
              setFeedbackRequestId(row.id);
              setFeedbackMode("edit");
              setFeedbackOpen(true);
              setActiveActionId(null);
            }}
          />

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-gray-500">
                Page {currentPage} of {totalPages}
                {totalItems > 0 ? ` · ${totalItems} total` : ""}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1 || loading}
                  onClick={() => goToPage(currentPage - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages || loading}
                  onClick={() => goToPage(currentPage + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <ChangeRequestUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedRequest(null);
        }}
        onSubmitSuccess={() => fetchChangeRequests(undefined, currentPage)}
      />

      <ChangeRequestFeedbackModal
        isOpen={feedbackOpen}
        mode={feedbackMode}
        requestId={feedbackRequestId}
        onClose={() => {
          setFeedbackOpen(false);
          setFeedbackRequestId(null);
        }}
        onSaved={() => fetchChangeRequests(undefined, currentPage)}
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