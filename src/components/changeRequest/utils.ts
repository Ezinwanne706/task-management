// src/components/changeRequest/utils.ts
import Cookies from "js-cookie";
import type { ChangeRequestItem, FilterState } from "@/types";

export function getOrganizationId(): string | undefined {
  try {
    return Cookies.get("organizationId") || undefined;
  } catch {
    return undefined;
  }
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

  let title = `No change requests found for: ${bits.join(", ")}`;
  if (
    active.approvalStatus &&
    !active.likelihoodOfRisk &&
    !active.riskValue &&
    !active.search
  ) {
    title = `No ${titleCase(active.approvalStatus)} change requests found`;
  } else if (
    active.likelihoodOfRisk &&
    !active.approvalStatus &&
    !active.riskValue &&
    !active.search
  ) {
    title = `No ${titleCase(active.likelihoodOfRisk)} risk change requests found`;
  } else if (active.approvalStatus && active.likelihoodOfRisk && !active.search) {
    title = `No ${titleCase(active.approvalStatus)} change requests with ${titleCase(active.likelihoodOfRisk)} risk found`;
  }

  return {
    title,
    subtitle: "Try a different filter or clear filters to see all requests",
  };
}

export function mapChangeStatus(status: string): "High" | "Mid" | "Low" {
  const upper = status?.toUpperCase() || "";
  if (upper.includes("HIGH")) return "High";
  if (upper.includes("MEDIUM") || upper === "MID") return "Mid";
  return "Low";
}

export function mapApprovalStatus(
  status: string,
): "Pending" | "Approved" | "Declined" {
  const upper = status?.toUpperCase() || "";
  if (upper.includes("APPROVED")) return "Approved";
  if (upper.includes("DECLINED") || upper.includes("REJECTED")) return "Declined";
  return "Pending";
}

export function mapApiDataToTableData(apiItems: any[]): ChangeRequestItem[] {
  return apiItems.map((item: any) => {
    const hasName = Boolean(item.createdByName || item.createdBy);
    const displayName = item.createdByName || item.createdBy || "—";
    const avatar =
      item.createdByAvatar ||
      (hasName && typeof displayName === "string"
        ? displayName.charAt(0).toUpperCase()
        : "—");

    return {
      id: item.id || "",
      projectName: item.projectName || item.projectId || "Unknown Project",
      projectId: item.projectId,
      requestedBy: { name: displayName, avatar, isCurrentUser: false },
      changeStatus: mapChangeStatus(item.likelihoodOfRisk || "Low"),
      approvalStatus: mapApprovalStatus(item.approvalStatus || "Pending"),
      dateCreated: item.createdAt
        ? new Date(item.createdAt).toLocaleDateString("en-GB")
        : "N/A",
      typeOfChange: item.typeOfChange,
      presentSituation: item.descOfPresent || item.presentSituation,
      justification: item.justificationOfChange || item.justification,
      informationAsset: item.assetToChange || item.informationAsset,
      newChangesRequired: item.newChangesRequired,
      benefitsOfChange: item.benefitsOfChange,
      potentialRisk: item.potentialRisk,
      impact: item.impact,
      likelihoodOfRisk: item.likelihoodOfRisk,
      impactValue: item.impactValue,
      riskValue: item.riskValue,
      mitigationNotes: item.mitigation,
      changeCategory: item.risks?.[0]?.category || "LOW",
      riskBenefitsNotes: item.risks?.[0]?.benefitOfChange || "",
      selectedLevelIds: item.approvalLevelId ? [item.approvalLevelId] : [],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      status: item.status,
      approvalLevel: item.approvalLevelId,
    };
  });
}

export function getMockData(): ChangeRequestItem[] {
  return [
    {
      id: "CR-001",
      projectName: "Protrack",
      requestedBy: { name: "Chinedum Odii", avatar: "CO", isCurrentUser: true },
      changeStatus: "High",
      approvalStatus: "Pending",
      dateCreated: "10/08/2024",
      likelihoodOfRisk: "HIGH",
    },
    {
      id: "CR-002",
      projectName: "IOMC Reno",
      requestedBy: { name: "Busola Alao", avatar: "BA", isCurrentUser: false },
      changeStatus: "Mid",
      approvalStatus: "Pending",
      dateCreated: "10/08/2024",
      likelihoodOfRisk: "MEDIUM",
    },
    {
      id: "CR-003",
      projectName: "HeirsOne",
      requestedBy: { name: "Odulu Amos", avatar: "OA", isCurrentUser: false },
      changeStatus: "Mid",
      approvalStatus: "Approved",
      dateCreated: "10/08/2024",
      likelihoodOfRisk: "MEDIUM",
    },
    {
      id: "CR-004",
      projectName: "System Dev.",
      requestedBy: { name: "Chinedum Odii", avatar: "CO", isCurrentUser: true },
      changeStatus: "Low",
      approvalStatus: "Approved",
      dateCreated: "10/08/2024",
      likelihoodOfRisk: "LOW",
    },
  ];
}

export function buildFilterParams(
  filters: FilterState,
  overrideFilters?: FilterState,
) {
  const active = overrideFilters ?? filters;
  const params: Record<string, string | number> = {
    currentPage: 1,
    pageSize: 50,
  };

  const orgId = getOrganizationId();
  if (orgId) params.organizationId = orgId;
  if (active.projectId) params.projectId = active.projectId;
  if (active.approvalStatus) params.approvalStatus = active.approvalStatus;
  if (active.likelihoodOfRisk) params.likelihoodOfRisk = active.likelihoodOfRisk;
  if (active.riskValue) params.riskValue = active.riskValue;
  if (active.search) params.search = active.search;
  if (active.fromDate) params.fromDate = active.fromDate;
  if (active.toDate) params.toDate = active.toDate;

  return params;
}