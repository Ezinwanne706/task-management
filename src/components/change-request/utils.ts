// src/components/changeRequest/utils.ts
import Cookies from "js-cookie";
import type { TableRow } from "@/components/change-request/ChangeRequestDataTable";

export type FilterState = {
  approvalStatus?: string;
  likelihoodOfRisk?: string;
  riskValue?: string;
  search?: string;
  projectId?: string;
  fromDate?: string;
  toDate?: string;
};

export function getOrganizationId(): string | undefined {
  try {
    return Cookies.get("organizationId") || undefined;
  } catch {
    return undefined;
  }
}

/** Logged-in user id from cookie / session (set at login) */
export function getCurrentUserId(): string | undefined {
  try {
    const fromCookie = Cookies.get("userId");
    if (fromCookie) return String(fromCookie);

    if (typeof window !== "undefined") {
      const fromSession = sessionStorage.getItem("userId");
      if (fromSession) return String(fromSession);

      const raw = sessionStorage.getItem("userData");
      if (raw) {
        const parsed = JSON.parse(raw) as { userId?: string };
        if (parsed?.userId) return String(parsed.userId);
      }
    }
  } catch {
    // ignore
  }
  return undefined;
}

export function titleCase(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export function getEmptyFilterMessage(active: FilterState): {
  title: string;
  subtitle: string;
} {
  const bits: string[] = [];

  if (active.approvalStatus) bits.push(titleCase(active.approvalStatus));
  if (active.likelihoodOfRisk)
    bits.push(`${titleCase(active.likelihoodOfRisk)} risk`);
  if (active.riskValue) bits.push(`${titleCase(active.riskValue)} risk value`);
  if (active.search?.trim()) bits.push(`matching “${active.search.trim()}”`);
  if (active.projectId) bits.push("for this project");
  if (active.fromDate && active.toDate) {
    bits.push(`between ${active.fromDate} and ${active.toDate}`);
  } else if (active.fromDate) {
    bits.push(`from ${active.fromDate}`);
  } else if (active.toDate) {
    bits.push(`until ${active.toDate}`);
  }

  if (bits.length === 0) {
    return {
      title: "No change requests found",
      subtitle: "Create a new change request to get started",
    };
  }

  return {
    title: `No change requests found for ${bits.join(", ")}`,
    subtitle: "Try adjusting or clearing your filters",
  };
}

function mapRiskLabel(value?: string): string {
  const v = (value || "").toUpperCase();
  if (v === "HIGH" || v === "CRITICAL") return "High";
  if (v === "MEDIUM" || v === "MID") return "Mid";
  if (v === "LOW") return "Low";
  return value ? titleCase(value) : "Low";
}

function mapApprovalLabel(value?: string): string {
  const v = (value || "").toUpperCase();
  if (v === "APPROVED") return "Approved";
  if (v === "DECLINED" || v === "REJECTED") return "Declined";
  return "Pending";
}

function getCreatorId(item: Record<string, unknown>): string {
  const raw =
    item.createdBy ??
    item.createdById ??
    item.userId ??
    item.requesterId ??
    item.originatorId ??
    item.ownerId ??
    "";
  return raw != null && raw !== "" ? String(raw) : "";
}

/** Map API items → table rows */
export function mapApiDataToTableData(items: unknown[]): TableRow[] {
  if (!Array.isArray(items)) return [];

  const currentUserId = getCurrentUserId();

  return items.map((raw) => {
    const item = raw as Record<string, unknown>;

    const id = String(item.id ?? "");
    const projectIdRaw = item.projectId;
    const projectId =
      projectIdRaw != null && String(projectIdRaw) !== ""
        ? String(projectIdRaw)
        : undefined;

    const projectName = String(
      item.projectName ?? projectId ?? "Unknown Project",
    );

    const creatorId = getCreatorId(item);
    const createdByName = String(
      item.createdByName ?? creatorId ?? "Unknown User",
    );
    const createdByAvatar = String(
      item.createdByAvatar ??
        (createdByName && createdByName !== "Unknown User"
          ? createdByName.charAt(0).toUpperCase()
          : "U"),
    );

    const isCurrentUser = Boolean(
      currentUserId && creatorId && String(currentUserId) === String(creatorId),
    );

    const riskSource = String(
      item.likelihoodOfRisk ?? item.riskValue ?? item.changeStatus ?? "LOW",
    );

    const createdAt = item.createdAt
      ? new Date(String(item.createdAt)).toLocaleDateString("en-GB")
      : "—";

    return {
      id,
      projectId,
      projectName,
      requestedBy: {
        name: createdByName,
        avatar: createdByAvatar,
        isCurrentUser,
      },
      changeStatus: mapRiskLabel(riskSource),
      approvalStatus: mapApprovalLabel(String(item.approvalStatus ?? "")),
      dateCreated: createdAt,
      typeOfChange: item.typeOfChange ? String(item.typeOfChange) : undefined,
      likelihoodOfRisk: item.likelihoodOfRisk
        ? String(item.likelihoodOfRisk)
        : undefined,
    };
  });
}

export function buildFilterParams(
  filters: FilterState,
  overrideFilters?: FilterState,
  paging?: { currentPage?: number; pageSize?: number },
) {
  const active = overrideFilters ?? filters;

  const params: Record<string, string | number> = {
    currentPage: paging?.currentPage ?? 1,
    pageSize: paging?.pageSize ?? 20,
  };

  const orgId = getOrganizationId();
  if (orgId) params.organizationId = orgId;

  if (active.projectId) params.projectId = active.projectId;
  if (active.approvalStatus) params.approvalStatus = active.approvalStatus;
  if (active.likelihoodOfRisk)
    params.likelihoodOfRisk = active.likelihoodOfRisk;
  if (active.riskValue) params.riskValue = active.riskValue;
  if (active.search?.trim()) params.search = active.search.trim();
  if (active.fromDate) params.fromDate = active.fromDate;
  if (active.toDate) params.toDate = active.toDate;

  return params;
}