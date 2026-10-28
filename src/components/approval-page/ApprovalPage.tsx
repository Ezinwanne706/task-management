"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import {
  getApprovals,
  getApprovalEntityId,
} from "@/actions/approvalController/getApprovalIds";
import ApprovalModal from "@/components/approval-page/ApprovalModal";
import ApprovalTable, {
  ProjectApproval,
} from "@/components/approval-page/ApprovalTable";
import { useUser } from "@/context/UserContext";

const PAGE_SIZE = 10;
const CLIENT_FETCH_SIZE = 100;
const CLIENT_MAX_PAGES = 5;

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "DECLINED", label: "Declined" },
] as const;

const PRIORITY_OPTIONS = [
  { value: "ALL", label: "All Priorities" },
  { value: "HIGH", label: "High" },
  { value: "MID", label: "Mid" },
  { value: "LOW", label: "Low" },
] as const;

type StatusFilter = (typeof STATUS_OPTIONS)[number]["value"];
type PriorityFilter = (typeof PRIORITY_OPTIONS)[number]["value"];

/** Raw approval row from reporting API */
interface ApprovalApiRow {
  id?: string;
  userId?: string;
  entityName?: string;
  createdByName?: string;
  departmentName?: string;
  priority?: string;
  approvalStatus?: string;
  comment?: string;
  entityId?: string;
  entityType?: "PROJECT" | "CHANGE_REQUEST" | "TASK";
  approvalGroupId?: string;
  level?: number;
}

function normalizePriority(
  raw: string | undefined | null,
): "HIGH" | "LOW" | "MEDIUM" {
  const p = String(raw || "")
    .toUpperCase()
    .trim();
  if (p === "HIGH" || p === "LOW" || p === "MEDIUM") return p;
  if (p === "MED" || p === "MID") return "MEDIUM";
  return "LOW";
}

function matchesStatus(
  approvalStatus: string | undefined,
  filter: StatusFilter,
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

function matchesPriority(
  priority: string | undefined,
  filter: PriorityFilter,
): boolean {
  if (filter === "ALL") return true;
  const normalized = normalizePriority(priority);
  return filter === "MID" ? normalized === "MEDIUM" : normalized === filter;
}

interface FilterSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  ariaLabel: string;
}

function FilterSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: FilterSelectProps) {
  return (
    <div className="relative w-full sm:w-40">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className="w-full cursor-pointer appearance-none rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2.5 pr-9 text-sm font-medium text-[var(--pt-text)] focus:border-[var(--pt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)]"
      />
    </div>
  );
}

function mapApproval(
  approval: ApprovalApiRow,
  userMap: Map<string, string>,
): ProjectApproval {
  const reviewerName = approval.userId
    ? userMap.get(approval.userId) || null
    : null;

  return {
    id: approval.id || "",
    projectName: approval.entityName || "Untitled",
    createdBy: approval.createdByName || "Unknown",
    departmentName: approval.departmentName || "General",
    priority: normalizePriority(approval.priority),
    approvalStatus: (approval.approvalStatus || "PENDING") as ProjectApproval["approvalStatus"],
    approvedBy: reviewerName,
    declinedBy: reviewerName,
    reason: approval.comment || "",
    entityId: approval.entityId || "",
    entityType: (approval.entityType || "PROJECT") as ProjectApproval["entityType"],
    approvalGroupId: approval.approvalGroupId || "",
    level: approval.level,
  };
}

const ApprovalPage = () => {
  const { showToast } = useToast();
  const { realUser, isLoading: userLoading } = useUser();
  const organizationId = realUser?.organizationId;

  const [allFiltered, setAllFiltered] = useState<ProjectApproval[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [serverTotal, setServerTotal] = useState(0);
  const [useClientPaging, setUseClientPaging] = useState(false);
  const [typeCounts, setTypeCounts] = useState({
    ALL: 0,
    PROJECT: 0,
    CHANGE_REQUEST: 0,
  });
  const [approvalType, setApprovalType] = useState<
    "ALL" | "PROJECT" | "CHANGE_REQUEST"
  >("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("ALL");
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

  const needsClientFilter = statusFilter !== "ALL" || priorityFilter !== "ALL";

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, approvalType, statusFilter, priorityFilter]);

  const fetchTypeCounts = useCallback(async () => {
    if (!organizationId) return;

    try {
      const [allRes, projectRes, changeRequestRes] = await Promise.all([
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          organizationId,
          search: searchTerm || undefined,
        }),
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          organizationId,
          search: searchTerm || undefined,
          entityType: "PROJECT",
        }),
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          organizationId,
          search: searchTerm || undefined,
          entityType: "CHANGE_REQUEST",
        }),
      ]);

      setTypeCounts({
        ALL: allRes.total || 0,
        PROJECT: projectRes.total || 0,
        CHANGE_REQUEST: changeRequestRes.total || 0,
      });
    } catch {
      // keep previous counts
    }
  }, [searchTerm, organizationId]);

  const fetchData = useCallback(async () => {
    if (!organizationId) {
      if (!userLoading) {
        setAllFiltered([]);
        setServerTotal(0);
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const usersRes = await getUsersAction({ pageSize: 100, organizationId });
      const userMap = new Map<string, string>();
      if (usersRes?.success) {
        usersRes.data.forEach((user: User) => {
          userMap.set(user.id, `${user.firstName} ${user.lastName}`);
        });
      }

      const entityType = approvalType === "ALL" ? undefined : approvalType;

      if (!needsClientFilter) {
        const approvalsRes = await getApprovals({
          currentPage,
          pageSize: PAGE_SIZE,
          organizationId,
          search: searchTerm || undefined,
          entityType,
        });

        if (approvalsRes.success && Array.isArray(approvalsRes.data)) {
          const rows = approvalsRes.data as ApprovalApiRow[];
          const mapped = rows.map((a) => mapApproval(a, userMap));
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

        while (keepGoing && page <= CLIENT_MAX_PAGES) {
          const res = await getApprovals({
            currentPage: page,
            pageSize: CLIENT_FETCH_SIZE,
            organizationId,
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

          const rows = res.data as ApprovalApiRow[];
          for (const row of rows) {
            const mapped = mapApproval(row, userMap);
            if (
              matchesStatus(mapped.approvalStatus, statusFilter) &&
              matchesPriority(mapped.priority, priorityFilter)
            ) {
              collected.push(mapped);
            }
          }

          const total = res.total ?? 0;
          if (
            res.data.length < CLIENT_FETCH_SIZE ||
            page * CLIENT_FETCH_SIZE >= total
          ) {
            keepGoing = false;
          } else {
            page += 1;
          }
        }

        setAllFiltered(collected);
        setServerTotal(collected.length);
        setUseClientPaging(true);
      }
    } catch {
      showToast("Failed to load approvals.", "error");
      setAllFiltered([]);
      setServerTotal(0);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    searchTerm,
    approvalType,
    statusFilter,
    priorityFilter,
    needsClientFilter,
    showToast,
    organizationId,
    userLoading,
  ]);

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
        const approvalDataArray: ApprovalApiRow[] = Array.isArray(
          response.data,
        )
          ? (response.data as ApprovalApiRow[])
          : [response.data as ApprovalApiRow];

        const pendingApprovals = approvalDataArray.filter(
          (a) => a.approvalStatus === "PENDING",
        );

        const approvalData = pendingApprovals.sort(
          (a, b) => (a.level || 999) - (b.level || 999),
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

    return !allFiltered.some(
      (approval) =>
        approval.entityId === item.entityId &&
        approval.level !== undefined &&
        approval.level < (item.level ?? 0) &&
        approval.approvalStatus === "PENDING",
    );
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
    type: "ALL" | "PROJECT" | "CHANGE_REQUEST";
    count: number;
  }) => (
    <button
      type="button"
      onClick={() => setApprovalType(type)}
      className={`relative flex items-center gap-2 border-b-2 px-4 pb-3 text-sm font-bold transition-colors ${
        approvalType === type
          ? "border-[var(--pt-accent)] text-[var(--pt-accent)]"
          : "border-transparent text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
      }`}
    >
      <span>{label}</span>
      {approvalType === type && (
        <span className="rounded-full bg-[var(--pt-accent-soft)] px-2 py-0.5 text-xs text-[var(--pt-accent)]">
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="flex min-h-screen w-full flex-col items-stretch overflow-x-hidden bg-[var(--pt-bg)] text-[var(--pt-text)]">
      <header className="w-full px-4 pb-4 pt-6 sm:px-6 md:px-8 xl:px-12 2xl:px-16">
        <div className="w-full space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h1 className="shrink-0 text-2xl font-bold tracking-tight text-[var(--pt-text)] md:text-[28px]">
              Approvals
            </h1>

            <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:justify-end">
              <div className="relative w-full sm:w-64 lg:w-72">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--pt-muted)]"
                />
                <input
                  type="text"
                  placeholder="Search by entity name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2.5 pl-9 pr-3 text-sm text-[var(--pt-text)] placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
                />
              </div>

              <FilterSelect
                value={statusFilter}
                onChange={(value) => setStatusFilter(value as StatusFilter)}
                options={STATUS_OPTIONS}
                ariaLabel="Filter by status"
              />
              <FilterSelect
                value={priorityFilter}
                onChange={(value) => setPriorityFilter(value as PriorityFilter)}
                options={PRIORITY_OPTIONS}
                ariaLabel="Filter by priority"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto border-b border-[var(--pt-border)] sm:gap-6">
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
        </div>
      </header>

      <main className="w-full flex-1 px-4 py-6 sm:px-6 md:px-8 xl:px-12 2xl:px-16">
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
};

export default ApprovalPage;