"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  Suspense,
} from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import {
  getApprovals,
  getApprovalEntityId,
} from "@/actions/approvalController/getApprovalIds";
import ApprovalModal from "./ApprovalModal";
import ApprovalTable, { ProjectApproval } from "./ApprovalTable";

type ApprovalStatusFilter = "ALL" | "PENDING" | "APPROVED" | "DECLINED";
type ApprovalEntityFilter = "ALL" | "PROJECT" | "CHANGE_REQUEST";

const PAGE_SIZE = 10;
/** Rows per request when filtering by status (client-side filter) */
const STATUS_FETCH_SIZE = 100;
const STATUS_MAX_PAGES = 5; // up to 500 rows

function normalizeStatus(raw: string | null): ApprovalStatusFilter {
  const s = (raw || "").toUpperCase().trim();
  if (s === "PENDING" || s === "APPROVED" || s === "DECLINED") return s;
  return "ALL";
}

function matchesStatus(
  approvalStatus: string | undefined,
  filter: ApprovalStatusFilter,
): boolean {
  if (filter === "ALL") return true;
  const s = String(approvalStatus || "")
    .toUpperCase()
    .trim();
  if (filter === "DECLINED") return s === "DECLINED" || s === "REJECTED";
  if (filter === "PENDING") {
    return s === "PENDING" || s === "DRAFT" || s === "";
  }
  return s === filter;
}

function mapApproval(
  approval: any,
  userMap: Map<string, string>,
): ProjectApproval {
  const reviewerName = approval.userId
    ? userMap.get(approval.userId) || null
    : null;

  return {
    id: approval.id,
    projectName: approval.entityName || "Untitled",
    createdBy: approval.createdByName || "Unknown",
    departmentName: approval.departmentName || "General",
    priority: approval.priority || "MEDIUM",
    approvalStatus: approval.approvalStatus || "PENDING",
    approvedBy: reviewerName,
    declinedBy: reviewerName,
    reason: approval.comment || "",
    entityId: approval.entityId,
    entityType: approval.entityType,
    approvalGroupId: approval.approvalGroupId,
    level: approval.level,
  };
}

function ApprovalPageInner() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const statusFromUrl = normalizeStatus(searchParams.get("status"));

  const [allFiltered, setAllFiltered] = useState<ProjectApproval[]>([]);
  const [serverTotal, setServerTotal] = useState(0);
  const [useClientPaging, setUseClientPaging] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [typeCounts, setTypeCounts] = useState({
    ALL: 0,
    PROJECT: 0,
    CHANGE_REQUEST: 0,
  });
  const [approvalType, setApprovalType] = useState<ApprovalEntityFilter>("ALL");
  const [statusFilter, setStatusFilter] =
    useState<ApprovalStatusFilter>(statusFromUrl);

  const [resolvingApprovalIds, setResolvingApprovalIds] = useState<Set<string>>(
    new Set(),
  );

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: "APPROVE" | "DECLINE" | null;
    targetItemId: string | null;
    entityId: string | null;
    reason: string;
  }>({
    isOpen: false,
    type: null,
    targetItemId: null,
    entityId: null,
    reason: "",
  });

  // Dashboard View all → ?status=PENDING|APPROVED|DECLINED
  useEffect(() => {
    setStatusFilter(statusFromUrl);
    setCurrentPage(1);
  }, [statusFromUrl]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, approvalType, statusFilter]);

  const setStatusAndUrl = (next: ApprovalStatusFilter) => {
    setStatusFilter(next);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "ALL") params.delete("status");
    else params.set("status", next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const fetchTypeCounts = useCallback(async () => {
    try {
      const [allRes, projectRes, changeRequestRes] = await Promise.all([
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          search: searchTerm || undefined,
        }),
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          search: searchTerm || undefined,
          entityType: "PROJECT",
        }),
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          search: searchTerm || undefined,
          entityType: "CHANGE_REQUEST",
        }),
      ]);

      setTypeCounts({
        ALL: allRes.total || 0,
        PROJECT: projectRes.total || 0,
        CHANGE_REQUEST: changeRequestRes.total || 0,
      });
    } catch (err) {
      console.error("Error fetching type counts:", err);
    }
  }, [searchTerm]);

  /**
   * ALL status → server pagination.
   * PENDING / APPROVED / DECLINED → multi-page fetch, client filter, client page.
   */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const usersRes = await getUsersAction({ pageSize: 100 });
      const userMap = new Map<string, string>();
      if (usersRes?.success) {
        usersRes.data.forEach((user: User) => {
          userMap.set(user.id, `${user.firstName} ${user.lastName}`);
        });
      }

      const entityType = approvalType === "ALL" ? undefined : approvalType;

      if (statusFilter === "ALL") {
        const approvalsRes = await getApprovals({
          currentPage,
          pageSize: PAGE_SIZE,
          search: searchTerm || undefined,
          entityType,
        });

        if (approvalsRes.success && Array.isArray(approvalsRes.data)) {
          const mapped = approvalsRes.data.map((a: any) =>
            mapApproval(a, userMap),
          );
          setAllFiltered(mapped);
          setServerTotal(approvalsRes.total ?? mapped.length);
          setUseClientPaging(false);
        } else {
          setAllFiltered([]);
          setServerTotal(0);
          setUseClientPaging(false);
        }
      } else {
        const collected: ProjectApproval[] = [];
        let page = 1;
        let keepGoing = true;

        while (keepGoing && page <= STATUS_MAX_PAGES) {
          const res = await getApprovals({
            currentPage: page,
            pageSize: STATUS_FETCH_SIZE,
            search: searchTerm || undefined,
            entityType,
          });

          if (
            !res.success ||
            !Array.isArray(res.data) ||
            res.data.length === 0
          ) {
            break;
          }

          for (const row of res.data) {
            const mapped = mapApproval(row, userMap);
            if (matchesStatus(mapped.approvalStatus, statusFilter)) {
              collected.push(mapped);
            }
          }

          const total = res.total ?? 0;
          const fetched = page * STATUS_FETCH_SIZE;
          if (res.data.length < STATUS_FETCH_SIZE || fetched >= total) {
            keepGoing = false;
          } else {
            page += 1;
          }
        }

        setAllFiltered(collected);
        setServerTotal(collected.length);
        setUseClientPaging(true);
      }
    } catch (err) {
      console.error("Approval load error:", err);
      showToast("Failed to load approvals.", "error");
      setAllFiltered([]);
      setServerTotal(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, approvalType, statusFilter, showToast]);

  useEffect(() => {
    fetchTypeCounts();
  }, [fetchTypeCounts]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalItems = useClientPaging ? allFiltered.length : serverTotal;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE) || 1);

  const pageRows = useMemo(() => {
    if (!useClientPaging) return allFiltered;
    const start = (currentPage - 1) * PAGE_SIZE;
    return allFiltered.slice(start, start + PAGE_SIZE);
  }, [allFiltered, currentPage, useClientPaging]);

  const resolveApprovalId = async (
    entityId: string,
    type: "APPROVE" | "DECLINE",
  ) => {
    setResolvingApprovalIds((prev) => new Set([...prev, entityId]));

    try {
      const response = await getApprovalEntityId({ entityId });

      if (response.success && response.data) {
        const approvalDataArray = Array.isArray(response.data)
          ? response.data
          : [response.data];

        const pendingApprovals = approvalDataArray.filter(
          (a: any) => a.approvalStatus === "PENDING",
        );

        const approvalData = pendingApprovals.sort(
          (a: any, b: any) => (a.level || 999) - (b.level || 999),
        )[0];

        const approvalId = approvalData?.id;

        if (approvalId) {
          setModalConfig({
            isOpen: true,
            type,
            targetItemId: approvalId,
            entityId,
            reason: "",
          });
        } else {
          showToast(
            "Could not resolve approval ID. Please try again.",
            "error",
          );
        }
      } else {
        showToast("Failed to resolve approval details.", "error");
      }
    } catch {
      showToast("Failed to resolve approval ID.", "error");
    } finally {
      setResolvingApprovalIds((prev) => {
        const next = new Set(prev);
        next.delete(entityId);
        return next;
      });
    }
  };

  const openActionModal = (entityId: string, type: "APPROVE" | "DECLINE") => {
    resolveApprovalId(entityId, type);
  };

  const canActOnApproval = (item: ProjectApproval): boolean => {
    if (!item.level) return true;

    const sameEntityApprovals = allFiltered.filter(
      (approval) => approval.entityId === item.entityId,
    );

    const hasLowerLevelPending = sameEntityApprovals.some(
      (approval) =>
        approval.level !== undefined &&
        approval.level < (item.level ?? 0) &&
        approval.approvalStatus === "PENDING",
    );

    return !hasLowerLevelPending;
  };

  const handleApprovalSuccess = () => {
    fetchData();
    fetchTypeCounts();
  };

  const TypeFilterButton = ({
    label,
    type,
    count,
  }: {
    label: string;
    type: ApprovalEntityFilter;
    count: number;
  }) => (
    <button
      type="button"
      onClick={() => setApprovalType(type)}
      className={`pb-3 px-4 text-sm font-bold relative flex items-center gap-2 border-b-2 transition-colors ${
        approvalType === type
          ? "text-blue-600 border-blue-600"
          : "text-gray-600 border-transparent hover:text-gray-800"
      }`}
    >
      <span>{label}</span>
      <span
        className={`text-xs px-2 py-0.5 rounded-full font-bold ${
          approvalType === type
            ? "bg-blue-100 text-blue-700"
            : "bg-gray-100 text-gray-600"
        }`}
      >
        {count}
      </span>
    </button>
  );

  const StatusFilterButton = ({
    label,
    value,
  }: {
    label: string;
    value: ApprovalStatusFilter;
  }) => (
    <button
      type="button"
      onClick={() => setStatusAndUrl(value)}
      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
        statusFilter === value
          ? "bg-gray-900 text-white border-gray-900"
          : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="bg-[#F9FAFB] min-h-screen w-full flex flex-col items-stretch overflow-x-hidden">
      <header className="w-full px-4 pt-6 sm:px-6 md:px-8 xl:px-12 2xl:px-16 pb-4">
        <div className="w-full space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl md:text-[28px] font-bold text-gray-800 tracking-tight">
                Approvals
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                All Approvals combines{" "}
                <span className="font-semibold text-gray-700">Project</span> and{" "}
                <span className="font-semibold text-gray-700">
                  Change Request
                </span>{" "}
                items
                {typeCounts.ALL > 0 && (
                  <span className="text-gray-400">
                    {" "}
                    ({typeCounts.PROJECT} + {typeCounts.CHANGE_REQUEST} ={" "}
                    {typeCounts.ALL})
                  </span>
                )}
              </p>
            </div>
            {statusFilter !== "ALL" && (
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-bold text-gray-800">{totalItems}</span>{" "}
                {statusFilter.toLowerCase()} approval
                {totalItems === 1 ? "" : "s"}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex gap-6 border-b border-gray-100 overflow-x-auto">
              <TypeFilterButton
                label="All Approvals"
                type="ALL"
                count={typeCounts.ALL}
              />
              <TypeFilterButton
                label="Project"
                type="PROJECT"
                count={typeCounts.PROJECT}
              />
              <TypeFilterButton
                label="Change Request"
                type="CHANGE_REQUEST"
                count={typeCounts.CHANGE_REQUEST}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 mr-1">
                Status:
              </span>
              <StatusFilterButton label="All" value="ALL" />
              <StatusFilterButton label="Pending" value="PENDING" />
              <StatusFilterButton label="Approved" value="APPROVED" />
              <StatusFilterButton label="Declined" value="DECLINED" />
            </div>

            <div className="w-full sm:w-80">
              <input
                type="text"
                placeholder="Search by entity name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 text-gray-900 text-sm"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="w-full px-4 py-6 sm:px-6 md:px-8 xl:px-12 2xl:px-16 flex-1">
        <ApprovalTable
          data={pageRows}
          isLoading={loading}
          onApprove={(entityId) => openActionModal(entityId, "APPROVE")}
          onDecline={(entityId) => openActionModal(entityId, "DECLINE")}
          resolvingApprovalIds={resolvingApprovalIds}
          canActOnApproval={canActOnApproval}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>

      <ApprovalModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        targetItemId={modalConfig.targetItemId}
        entityId={modalConfig.entityId}
        onClose={() =>
          setModalConfig({
            isOpen: false,
            type: null,
            targetItemId: null,
            entityId: null,
            reason: "",
          })
        }
        onSuccess={handleApprovalSuccess}
      />
    </div>
  );
}

export default function ApprovalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] text-sm text-gray-500">
          Loading approvals…
        </div>
      }
    >
      <ApprovalPageInner />
    </Suspense>
  );
}
