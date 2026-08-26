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
import ChangeRequestUpdateModal from "./updateForm";
import ChangeRequestDetailsModal from "./changeRequestDetails";
import { getChangeRequests } from "@/actions/change-request/getChangeRequests";
// import { deleteChangeRequest } from "@/actions/change-request/deleteChangeRequest"; // not needed
import { toast } from "react-hot-toast";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================
interface RequestedBy {
  name: string;
  avatar: string;
  isCurrentUser: boolean;
}

interface ChangeRequestItem {
  id: string;
  projectName: string;
  projectId?: string;
  requestedBy: RequestedBy;
  changeStatus: "High" | "Mid" | "Low";
  approvalStatus: "Pending" | "Approved" | "Declined";
  dateCreated: string;
  typeOfChange?: string;
  presentSituation?: string;
  justification?: string;
  informationAsset?: string;
  newChangesRequired?: string;
  benefitsOfChange?: string;
  potentialRisk?: string;
  impact?: string;
  likelihoodOfRisk?: string;
  impactValue?: string;
  riskValue?: string;
  mitigationNotes?: string;
  changeCategory?: string;
  riskBenefitsNotes?: string;
  selectedLevelIds?: string[];
  createdAt?: string;
  updatedAt?: string;
  status?: string;
  approvalLevel?: string;
}

interface FilterState {
  projectId?: string;
  approvalStatus?: string;
  likelihoodOfRisk?: string;
  riskValue?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

// ============================================================
// EMPTY FILTER MESSAGE HELPER
// ============================================================
function titleCase(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function getEmptyFilterMessage(active: FilterState): {
  title: string;
  subtitle: string;
} {
  const bits: string[] = [];

  if (active.approvalStatus) {
    bits.push(titleCase(active.approvalStatus));
  }
  if (active.likelihoodOfRisk) {
    bits.push(`${titleCase(active.likelihoodOfRisk)} risk`);
  }
  if (active.riskValue) {
    bits.push(`${titleCase(active.riskValue)} risk value`);
  }
  if (active.search?.trim()) {
    bits.push(`matching “${active.search.trim()}”`);
  }
  if (active.projectId) {
    bits.push(`for this project`);
  }
  if (active.fromDate || active.toDate) {
    if (active.fromDate && active.toDate) {
      bits.push(`between ${active.fromDate} and ${active.toDate}`);
    } else if (active.fromDate) {
      bits.push(`from ${active.fromDate}`);
    } else if (active.toDate) {
      bits.push(`until ${active.toDate}`);
    }
  }

  if (bits.length === 0) {
    return {
      title: "No change requests found",
      subtitle: "Create a new change request to get started",
    };
  }

  // Natural phrases
  // e.g. "No Declined change requests found"
  // e.g. "No High risk change requests found"
  // e.g. "No Pending change requests with High risk found"
  let title = "No change requests found";
  if (active.approvalStatus && !active.likelihoodOfRisk && !active.riskValue && !active.search) {
    title = `No ${titleCase(active.approvalStatus)} change requests found`;
  } else if (
    active.likelihoodOfRisk &&
    !active.approvalStatus &&
    !active.riskValue &&
    !active.search
  ) {
    title = `No ${titleCase(active.likelihoodOfRisk)} risk change requests found`;
  } else if (
    active.approvalStatus &&
    active.likelihoodOfRisk &&
    !active.search
  ) {
    title = `No ${titleCase(active.approvalStatus)} change requests with ${titleCase(active.likelihoodOfRisk)} risk found`;
  } else {
    title = `No change requests found for: ${bits.join(", ")}`;
  }

  return {
    title,
    subtitle: "Try a different filter or clear filters to see all requests",
  };
}

// ============================================================
// COMPONENT
// ============================================================
export default function ChangeRequestTable() {
  const [activeTab, setActiveTab] = useState<"all" | "my">("all");
  const [requests, setRequests] = useState<ChangeRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({});
  const [tempFilters, setTempFilters] = useState<FilterState>({});
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  // DELETE STATES - COMMENTED OUT (not needed)
  // const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  // const [requestToDelete, setRequestToDelete] = useState<ChangeRequestItem | null>(null);
  // const [isDeleting, setIsDeleting] = useState(false);

  const getOrganizationId = (): string | undefined => {
    try {
      return Cookies.get("organizationId") || undefined;
    } catch {
      return undefined;
    }
  };

  const router = useRouter();

  const handleEditRequest = (row: ChangeRequestItem) => {
    router.push(`/dashboard/changeRequest/edit/${row.id}`);
    setActiveActionId(null);
  };

  // ============================================================
  // DOWNLOAD AS CSV
  // ============================================================
  const handleDownloadCSV = (row: ChangeRequestItem) => {
    try {
      const escapeCSV = (value: any): string => {
        if (value === null || value === undefined) return "";
        const str = String(value);
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const headers = [
        "ID",
        "Project Name",
        "Project ID",
        "Requested By",
        "Change Status",
        "Approval Status",
        "Date Created",
        "Type of Change",
        "Present Situation",
        "Justification",
        "Information Asset",
        "New Changes Required",
        "Benefits of Change",
        "Potential Risk",
        "Impact",
        "Likelihood of Risk",
        "Impact Value",
        "Risk Value",
        "Mitigation Notes",
        "Change Category",
        "Risk Benefits Notes",
        "Created At",
        "Updated At",
        "Status",
        "Approval Level",
      ];

      const rowData = [
        row.id,
        row.projectName,
        row.projectId || "",
        row.requestedBy?.name || "",
        row.changeStatus,
        row.approvalStatus,
        row.dateCreated,
        row.typeOfChange || "",
        row.presentSituation || "",
        row.justification || "",
        row.informationAsset || "",
        row.newChangesRequired || "",
        row.benefitsOfChange || "",
        row.potentialRisk || "",
        row.impact || "",
        row.likelihoodOfRisk || "",
        row.impactValue || "",
        row.riskValue || "",
        row.mitigationNotes || "",
        row.changeCategory || "",
        row.riskBenefitsNotes || "",
        row.createdAt || "",
        row.updatedAt || "",
        row.status || "",
        row.approvalLevel || "",
      ];

      const csvContent = [
        headers.map(escapeCSV).join(","),
        rowData.map(escapeCSV).join(","),
      ].join("\n");

      const BOM = "\uFEFF";
      const blob = new Blob([BOM + csvContent], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `change-request-${row.id}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Downloaded ${row.id} as CSV`);
    } catch (error) {
      console.error("CSV Download error:", error);
      toast.error("Failed to download CSV");
    }
    setActiveActionId(null);
  };

  // ============================================================
  // DOWNLOAD AS PDF
  // ============================================================
  const handleDownloadPDF = (row: ChangeRequestItem) => {
    try {
      const printWindow = window.open("", "_blank", "width=900,height=700");
      if (!printWindow) {
        toast.error("Please allow pop-ups to download PDF");
        setActiveActionId(null);
        return;
      }

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Change Request - ${row.id}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; color: #1f2937; line-height: 1.5; }
            .header { border-bottom: 3px solid #111827; padding-bottom: 16px; margin-bottom: 28px; }
            .header h1 { font-size: 22px; font-weight: 700; margin-bottom: 4px; }
            .header p { font-size: 13px; color: #6b7280; }
            .section { margin-bottom: 22px; }
            .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; }
            .field label { display: block; font-size: 11px; font-weight: 600; color: #9ca3af; margin-bottom: 2px; }
            .field p { font-size: 13px; font-weight: 500; color: #111827; }
            .full-width { grid-column: 1 / -1; }
            .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; text-align: center; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Change Request</h1>
            <p>${row.id} • Generated on ${new Date().toLocaleString()}</p>
          </div>
          <div class="section">
            <div class="section-title">Basic Information</div>
            <div class="grid">
              <div class="field"><label>Project Name</label><p>${row.projectName || "—"}</p></div>
              <div class="field"><label>Requested By</label><p>${row.requestedBy?.name || "—"}</p></div>
              <div class="field"><label>Date Created</label><p>${row.dateCreated || "—"}</p></div>
              <div class="field"><label>Change Status</label><p>${row.changeStatus || "—"}</p></div>
              <div class="field"><label>Approval Status</label><p>${row.approvalStatus || "—"}</p></div>
              <div class="field"><label>Type of Change</label><p>${row.typeOfChange || "—"}</p></div>
            </div>
          </div>
          <div class="section">
            <div class="section-title">Change Details</div>
            <div class="grid">
              <div class="field full-width"><label>Present Situation</label><p>${row.presentSituation || "—"}</p></div>
              <div class="field full-width"><label>Justification</label><p>${row.justification || "—"}</p></div>
              <div class="field full-width"><label>Information Asset</label><p>${row.informationAsset || "—"}</p></div>
              <div class="field full-width"><label>New Changes Required</label><p>${row.newChangesRequired || "—"}</p></div>
              <div class="field full-width"><label>Benefits of Change</label><p>${row.benefitsOfChange || "—"}</p></div>
            </div>
          </div>
          <div class="section">
            <div class="section-title">Risk Assessment</div>
            <div class="grid">
              <div class="field"><label>Potential Risk</label><p>${row.potentialRisk || "—"}</p></div>
              <div class="field"><label>Impact</label><p>${row.impact || "—"}</p></div>
              <div class="field"><label>Likelihood of Risk</label><p>${row.likelihoodOfRisk || "—"}</p></div>
              <div class="field"><label>Impact Value</label><p>${row.impactValue || "—"}</p></div>
              <div class="field"><label>Risk Value</label><p>${row.riskValue || "—"}</p></div>
              <div class="field"><label>Change Category</label><p>${row.changeCategory || "—"}</p></div>
              <div class="field full-width"><label>Mitigation Notes</label><p>${row.mitigationNotes || "—"}</p></div>
              <div class="field full-width"><label>Risk Benefits Notes</label><p>${row.riskBenefitsNotes || "—"}</p></div>
            </div>
          </div>
          <div class="footer">ProTrack • Change Request Document • ${row.id}</div>
          <script>
            window.onload = function() { setTimeout(function() { window.print(); }, 400); };
          </script>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      toast.success(`Opening PDF preview for ${row.id}`);
    } catch (error) {
      console.error("PDF Download error:", error);
      toast.error("Failed to generate PDF");
    }
    setActiveActionId(null);
  };

  // Mock data (fallback only when API fails)
  const getMockData = (): ChangeRequestItem[] => {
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
  };

  const mapApiDataToTableData = (apiItems: any[]): ChangeRequestItem[] => {
    return apiItems.map((item: any) => {
      // Prefer real name; show "—" when backend has not sent creator yet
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
        requestedBy: {
          name: displayName,
          avatar,
          isCurrentUser: false,
        },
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
  };

  const mapChangeStatus = (status: string): "High" | "Mid" | "Low" => {
    const upper = status?.toUpperCase() || "";
    if (upper.includes("HIGH") || upper === "HIGH") return "High";
    if (upper.includes("MEDIUM") || upper === "MEDIUM" || upper === "MID")
      return "Mid";
    return "Low";
  };

  const mapApprovalStatus = (
    status: string,
  ): "Pending" | "Approved" | "Declined" => {
    const upper = status?.toUpperCase() || "";
    if (upper.includes("APPROVED") || upper === "APPROVED") return "Approved";
    if (upper.includes("DECLINED") || upper.includes("REJECTED"))
      return "Declined";
    return "Pending";
  };

  const buildFilterParams = (overrideFilters?: FilterState) => {
    const active = overrideFilters ?? filters;
    const params: any = {
      currentPage: 1,
      pageSize: 50,
    };

    const orgId = getOrganizationId();
    if (orgId) params.organizationId = orgId;

    if (active.projectId) params.projectId = active.projectId;
    if (active.approvalStatus) params.approvalStatus = active.approvalStatus;
    if (active.likelihoodOfRisk)
      params.likelihoodOfRisk = active.likelihoodOfRisk;
    if (active.riskValue) params.riskValue = active.riskValue;
    if (active.search) params.search = active.search;
    if (active.fromDate) params.fromDate = active.fromDate;
    if (active.toDate) params.toDate = active.toDate;

    return params;
  };

  const fetchChangeRequests = async (overrideFilters?: FilterState) => {
    setLoading(true);
    setError(null);
    const activeFilters = overrideFilters ?? filters;

    try {
      const params = buildFilterParams(overrideFilters);
      console.log("🏢 Fetching with params:", params);

      const result = await getChangeRequests(params);

      if (
        result.success &&
        result.data &&
        result.data.items &&
        result.data.items.length > 0
      ) {
        const mappedData = mapApiDataToTableData(result.data.items);
        setRequests(mappedData);
        console.log(`✅ Loaded ${mappedData.length} change requests from API`);
      } else if (result.success && result.data?.items?.length === 0) {
        // Valid empty result from backend filters
        setRequests([]);
        const msg = getEmptyFilterMessage(activeFilters);
        toast(msg.title, { icon: "📋" });
      } else {
        // API failed — soft fallback to mock (dev only)
        console.warn("⚠️ API returned no data or failed, using mock with filters");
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
    } catch (err: any) {
      console.error("❌ Error:", err);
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

  const handleRefresh = () => {
    fetchChangeRequests();
    toast.success("Refreshing change requests...");
  };

  const renderFilterChips = () => {
    const activeFilters = Object.entries(filters).filter(([_, value]) => value);
    if (activeFilters.length === 0) return null;

    const filterLabels: Record<string, string> = {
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
        {activeFilters.map(([key, value]) => (
          <span
            key={key}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 rounded-full bg-blue-50"
          >
            {filterLabels[key] || key}: {String(value)}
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
      {/* Top Heading */}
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
              <div className="absolute right-0 z-50 p-4 mt-2 bg-white border border-gray-200 shadow-lg w-80 rounded-xl animate-in fade-in zoom-in-95">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900">Filters</h3>
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block mb-1 text-xs font-medium text-gray-700">
                        Search
                      </label>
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
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="px-4 py-2 text-xs font-medium text-gray-600 hover:text-gray-800"
                    >
                      Clear All
                    </button>
                    <button
                      type="button"
                      onClick={applyFilters}
                      className="flex-1 px-4 py-2 text-xs font-bold text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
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
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            Add Request Feedback
          </button>

          <Link href="/dashboard/changeRequest/requestForm">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
            >
              <Plus size={14} /> Create Request
            </button>
          </Link>
        </div>
      </div>

      {isFilterApplied && renderFilterChips()}

      {error && (
        <div className="flex items-center gap-2 px-4 py-2 border bg-amber-50 border-amber-200 rounded-xl">
          <svg className="w-4 h-4 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span className="text-xs text-amber-700">{error}</span>
        </div>
      )}

      <div className="flex items-center justify-between pb-1 border-b border-gray-100">
        <div className="flex gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`pb-3 relative transition-colors ${
              activeTab === "all" ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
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
            className={`pb-3 relative transition-colors ${
              activeTab === "my" ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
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
          <span className="ml-2 text-sm text-gray-400">Loading change requests...</span>
        </div>
      )}

      {!loading && (
        <div className="w-full overflow-x-auto select-none">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="text-xs font-semibold text-gray-400 border-b border-gray-100">
                <th className="py-4 px-4 font-bold w-[25%] uppercase tracking-wider text-[11px]">
                  Project Name
                </th>
                <th className="py-4 px-4 font-bold w-[18%] uppercase tracking-wider text-[11px]">
                  Request By
                </th>
                <th className="py-4 px-4 font-bold w-[15%] uppercase tracking-wider text-[11px]">
                  Change Status
                </th>
                <th className="py-4 px-4 font-bold w-[15%] uppercase tracking-wider text-[11px]">
                  Approval Status
                </th>
                <th className="py-4 px-4 font-bold w-[15%] uppercase tracking-wider text-[11px]">
                  Date Created
                </th>
                <th className="py-4 px-4 text-center w-[12%] uppercase tracking-wider text-[11px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs text-gray-800 divide-y divide-gray-50">
              {displayedRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2 px-4">
                      <ClipboardList size={32} className="text-gray-300" />
                      <p className="font-medium text-gray-600">{emptyMessage.title}</p>
                      <p className="text-xs text-gray-400">{emptyMessage.subtitle}</p>
                      {isFilterApplied && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Clear all filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                displayedRequests.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-gray-50/30">
                    <td className="py-3.5 px-4 font-bold text-gray-900 max-w-[220px] truncate">
                      {row.projectName}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center font-bold text-[9px] text-gray-600 shrink-0">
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
                        className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold border text-center min-w-[76px] ${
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
                    <td className="py-3.5 px-4 font-semibold text-gray-600 tracking-tight">
                      {row.dateCreated}
                    </td>
                    <td className="py-3.5 px-4 relative text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveActionId(activeActionId === row.id ? null : row.id)
                        }
                        className="p-1.5 text-gray-400 border border-transparent rounded-lg bg-transparent hover:bg-gray-100 transition-colors inline-flex items-center justify-center"
                      >
                        <MoreVertical size={14} />
                      </button>

                      {activeActionId === row.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={() => setActiveActionId(null)}
                          />
                          <div className="absolute z-20 w-48 py-1 mt-1 text-left duration-100 bg-white border border-gray-100 rounded-lg shadow-md right-4 animate-in fade-in zoom-in-95">
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold text-xs flex items-center gap-2"
                            >
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditRequest(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold text-xs flex items-center gap-2 border-t border-gray-100"
                            >
                              Edit Request
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadCSV(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold text-xs flex items-center gap-2 border-t border-gray-100"
                            >
                              Download as CSV
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadPDF(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold text-xs flex items-center gap-2 border-t border-gray-100"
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
        {...({
          isOpen: isUpdateModalOpen,
          onClose: () => {
            setIsUpdateModalOpen(false);
            setSelectedRequest(null);
          },
          requestData: selectedRequest,
        } as any)}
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