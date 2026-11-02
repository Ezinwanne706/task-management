"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

import ChangeRequestUpdateModal from "@/components/change-request/updateForm";
import ChangeRequestDetailsModal from "@/components/change-request/changeRequestDetails";
import ChangeRequestFeedbackModal, {
  type FeedbackModalMode,
} from "./ChangeRequestFeedbackModal";
import ChangeRequestHeader from "@/components/change-request/ChangeRequestHeader";
import {
  ChangeRequestFilterDropdown,
  ChangeRequestFilterChips,
  type FilterState,
} from "@/components/change-request/ChangeRequestFilterPanel";
import ChangeRequestDataTable, {
  type TableRow,
} from "@/components/change-request/ChangeRequestDataTable";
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
  const [myPage, setMyPage] = useState(1);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMode, setFeedbackMode] = useState<FeedbackModalMode>("view");
  const [feedbackRequestId, setFeedbackRequestId] = useState<string | null>(
    null,
  );

  const [feedbackPrefill, setFeedbackPrefill] = useState<{
    projectId?: string | null;
    changeRequestId?: string | null;
  }>({});

  const fetchChangeRequests = useCallback(
    async (overrideFilters?: FilterState, page: number = 1) => {
      setLoading(true);
      setError(null);

      try {
        const params = buildFilterParams(filters, overrideFilters, {
          currentPage: page,
          pageSize: PAGE_SIZE,
        });

        const result = await getChangeRequests(params as any);

        if (!result.success) {
          setRequests([]);
          setTotalPages(1);
          setTotalItems(0);
          setError(result.message || "Failed to load change requests.");
          toast.error(result.message || "Failed to load change requests.");
          return;
        }

        const items = Array.isArray(result.data?.items)
          ? result.data!.items
          : [];

        const mapped = mapApiDataToTableData(items) as TableRow[];
        setRequests(mapped);
        setTotalPages(Math.max(1, result.data?.totalPages || 1));
        setTotalItems(result.data?.total ?? mapped.length);
        setCurrentPage(result.data?.currentPage || page);
      } catch {
        setRequests([]);
        setTotalPages(1);
        setTotalItems(0);
        setError("Failed to load change requests. Please try again.");
        toast.error("Failed to load change requests. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [filters],
  );

  useEffect(() => {
    fetchChangeRequests(undefined, 1);
  }, [fetchChangeRequests]);

  const applyFilters = () => {
    const newFilters = { ...tempFilters };
    setFilters(newFilters);
    setIsFilterApplied(Object.values(newFilters).some(Boolean));
    setIsFilterOpen(false);
    setCurrentPage(1);
    setMyPage(1);
    fetchChangeRequests(newFilters, 1);
  };

  const clearFilters = () => {
    setFilters({});
    setTempFilters({});
    setIsFilterApplied(false);
    setIsFilterOpen(false);
    setCurrentPage(1);
    setMyPage(1);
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
    setMyPage(1);
    fetchChangeRequests(newFilters, 1);
  };

  const goToPage = (page: number) => {
    if (page < 1 || page === currentPage || page > totalPages) return;
    setCurrentPage(page);
    fetchChangeRequests(undefined, page);
  };

  const myRequests = useMemo(
    () => requests.filter((req) => req.requestedBy?.isCurrentUser === true),
    [requests],
  );

  const myTotalPages = Math.max(
    1,
    Math.ceil(myRequests.length / PAGE_SIZE) || 1,
  );

  useEffect(() => {
    if (myPage > myTotalPages) setMyPage(myTotalPages);
  }, [myPage, myTotalPages]);

  const myPageRows = useMemo(() => {
    const start = (myPage - 1) * PAGE_SIZE;
    return myRequests.slice(start, start + PAGE_SIZE);
  }, [myRequests, myPage]);

  const displayedRequests = activeTab === "my" ? myPageRows : requests;

  const allTabCount = totalItems;
  const myTabCount = myRequests.length;

  const tableCurrentPage = activeTab === "my" ? myPage : currentPage;
  const tableTotalPages = activeTab === "my" ? myTotalPages : totalPages;
  const tableTotalItems = activeTab === "my" ? myRequests.length : totalItems;

  const handlePageChange = (page: number) => {
    if (activeTab === "my") {
      if (page < 1 || page > myTotalPages || page === myPage) return;
      setMyPage(page);
      return;
    }
    goToPage(page);
  };

  const emptyMessage =
    activeTab === "my" && myRequests.length === 0
      ? {
          title: "No change requests created by you",
          subtitle: "Requests you create will appear here",
        }
      : getEmptyFilterMessage(filters);

  return (
    <div className="relative mx-auto w-full max-w-7xl space-y-6 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6">
      <ChangeRequestHeader
        loading={loading}
        showCount={false}
        isFilterApplied={isFilterApplied}
        isFilterOpen={isFilterOpen}
        onRefresh={() => {
          fetchChangeRequests(undefined, currentPage);
          toast.success("Refreshing change requests...");
        }}
        onToggleFilter={() => setIsFilterOpen(!isFilterOpen)}
        onAddFeedback={() => {
          setFeedbackPrefill({});
          setIsUpdateModalOpen(true);
        }}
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
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 dark:border-amber-800 dark:bg-amber-950/40">
          <span className="text-xs text-amber-700 dark:text-amber-200">
            {error}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-[var(--pt-border)] pb-1">
        <div className="flex gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setActiveTab("all");
              setMyPage(1);
            }}
            className={`relative flex items-center gap-2 pb-3 ${
              activeTab === "all"
                ? "text-[var(--pt-accent)]"
                : "text-[var(--pt-muted)]"
            }`}
          >
            All Requests
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                activeTab === "all"
                  ? "bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
                  : "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
              }`}
            >
              {allTabCount}
            </span>
            {activeTab === "all" && (
              <div className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[var(--pt-accent)]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("my");
              setMyPage(1);
            }}
            className={`relative flex items-center gap-2 pb-3 ${
              activeTab === "my"
                ? "text-[var(--pt-accent)]"
                : "text-[var(--pt-muted)]"
            }`}
          >
            My Requests
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                activeTab === "my"
                  ? "bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
                  : "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
              }`}
            >
              {myTabCount}
            </span>
            {activeTab === "my" && (
              <div className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[var(--pt-accent)]" />
            )}
          </button>
        </div>

        {loading && (
          <span className="flex items-center gap-1 text-xs text-[var(--pt-muted)]">
            <Loader2 size={12} className="animate-spin" /> Loading...
          </span>
        )}
      </div>

      <ChangeRequestDataTable
        rows={displayedRequests}
        emptyTitle={emptyMessage.title}
        emptySubtitle={emptyMessage.subtitle}
        showClearFilters={isFilterApplied}
        onClearFilters={clearFilters}
        activeActionId={activeActionId}
        setActiveActionId={setActiveActionId}
        loading={loading}
        currentPage={tableCurrentPage}
        totalPages={tableTotalPages}
        totalItems={tableTotalItems}
        pageSize={PAGE_SIZE}
        onPageChange={handlePageChange}
        onViewDetails={(row) => {
          setSelectedRequest(row);
          setIsDetailsModalOpen(true);
          setActiveActionId(null);
        }}
        onEdit={(row) => {
          router.push(`/dashboard/changeRequest/edit/${row.id}`);
          setActiveActionId(null);
        }}
        onAddFeedback={(row) => {
          setFeedbackPrefill({
            projectId: row.projectId || null,
            changeRequestId: row.id,
          });
          setIsUpdateModalOpen(true);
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

      <ChangeRequestUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedRequest(null);
          setFeedbackPrefill({});
        }}
        initialProjectId={feedbackPrefill.projectId}
        initialChangeRequestId={feedbackPrefill.changeRequestId}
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
