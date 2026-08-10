"use client";

import React, { useState, useEffect } from "react";
import {
  ListFilter,
  Plus,
  MoreVertical,
  Flag,
  ClipboardList,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import ChangeRequestUpdateModal from "./updateForm";
import ChangeRequestDetailsModal from "./changeRequestDetails";
import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";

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
  // Full details (for the details modal)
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
  // API response fields
  createdAt?: string;
  updatedAt?: string;
  status?: string;
  approvalLevel?: string;
}

// API Response Types
interface ApiResponse {
  statusCode: number;
  message: string;
  status: boolean;
  data: {
    items: ChangeRequestItem[];
    total: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

// ============================================================
// API CALLS
// ============================================================

const BASE_URL =
  process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
  process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

const getChangeRequests = async ({
  currentPage = 1,
  pageSize = 10,
  status,
  organizationId,
}: {
  currentPage?: number;
  pageSize?: number;
  status?: string;
  organizationId?: string;
}): Promise<{ success: boolean; data: ChangeRequestItem[]; total: number }> => {
  try {
    const token = Cookies.get("accessToken");
    const queryParams = new URLSearchParams();

    queryParams.append("currentPage", currentPage.toString());
    queryParams.append("pageSize", pageSize.toString());
    queryParams.append("sortBy", "createdAt");
    queryParams.append("sortOrder", "DESC");

    if (organizationId) {
      queryParams.append("organizationId", organizationId);
    }

    if (status) {
      queryParams.append("status", status);
    }

    const url = `${BASE_URL}/api/v1/change-requests?${queryParams.toString()}`;
    console.log(`🌐 Fetching change requests: ${url}`);

    const response = await fetchData<ApiResponse>(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    });

    console.log(`📦 Change requests response:`, response);

    let items: ChangeRequestItem[] = [];
    let total = 0;

    // Handle different response structures
    if (response?.data?.items && Array.isArray(response.data.items)) {
      items = response.data.items;
      total = response.data.total || items.length;
    } else if (response?.data && Array.isArray(response.data)) {
      items = response.data;
      total = items.length;
    } else if (Array.isArray(response)) {
      items = response;
      total = items.length;
    }

    // Map API response to our component's expected format
    const mappedItems = items.map((item: any) => ({
      id: item.id || item._id || "",
      projectName: item.projectName || item.project?.name || "Unknown Project",
      projectId: item.projectId || item.project?.id,
      requestedBy: {
        name: item.requestedBy?.name || item.createdBy?.name || "Unknown User",
        avatar: item.requestedBy?.avatar || item.createdBy?.avatar || "U",
        isCurrentUser: item.requestedBy?.isCurrentUser || false,
      },
      changeStatus: mapChangeStatus(item.changeStatus || item.status || "Low"),
      approvalStatus: mapApprovalStatus(
        item.approvalStatus || item.status || "Pending",
      ),
      dateCreated:
        item.dateCreated || item.createdAt
          ? new Date(item.createdAt).toLocaleDateString("en-GB")
          : "N/A",
      // Full details
      typeOfChange: item.typeOfChange,
      presentSituation: item.presentSituation || item.descOfPresentSituation,
      justification: item.justification || item.justOfChange,
      informationAsset: item.informationAsset || item.systemOrAssetToChange,
      newChangesRequired:
        item.newChangesRequired || item.detailsOfNewChangesRequired,
      benefitsOfChange: item.benefitsOfChange || item.benefitOfChange,
      potentialRisk: item.potentialRisk,
      impact: item.impact,
      likelihoodOfRisk: item.likelihoodOfRisk,
      impactValue: item.impactValue,
      riskValue: item.riskValue,
      mitigationNotes: item.mitigationNotes || item.mitigation,
      changeCategory: item.changeCategory,
      riskBenefitsNotes: item.riskBenefitsNotes,
      selectedLevelIds:
        item.selectedLevelIds ||
        (item.approvalLevel ? [item.approvalLevel] : []),
      // Raw fields
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      status: item.status,
      approvalLevel: item.approvalLevel,
    }));

    console.log(`✅ Mapped ${mappedItems.length} change requests`);

    return {
      success: response?.statusCode === 200 || response?.status || false,
      data: mappedItems,
      total,
    };
  } catch (error) {
    console.error("❌ Error fetching change requests:", error);
    return { success: false, data: [], total: 0 };
  }
};

// Helper functions to map status values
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

  // Get organization ID from cookies
  const getOrganizationId = (): string | undefined => {
    try {
      const orgId = Cookies.get("organizationId");
      return orgId || undefined;
    } catch {
      return undefined;
    }
  };

  // Fetch change requests
  const fetchChangeRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const organizationId = getOrganizationId();
      console.log("🏢 Organization ID:", organizationId);

      const result = await getChangeRequests({
        organizationId,
        currentPage: 1,
        pageSize: 50,
      });

      if (result.success) {
        setRequests(result.data);
        console.log(`✅ Loaded ${result.data.length} change requests`);
      } else {
        // If API fails, use mock data for now (remove this when API is ready)
        console.warn("⚠️ API not ready, using mock data");
        setRequests(getMockData());
      }
    } catch (err) {
      console.error("❌ Error:", err);
      setError("Failed to load change requests. Please try again.");
      // Fallback to mock data
      setRequests(getMockData());
    } finally {
      setLoading(false);
    }
  };

  // Mock data (temporary - remove when API is ready)
  const getMockData = (): ChangeRequestItem[] => {
    return [
      {
        id: "CR-001",
        projectName: "Protrack",
        requestedBy: {
          name: "Chinedum Odii",
          avatar: "CO",
          isCurrentUser: true,
        },
        changeStatus: "High",
        approvalStatus: "Pending",
        dateCreated: "10/08/2024",
        typeOfChange: "Database Schema Migration & API Optimization",
        presentSituation:
          "The current project tracking architecture uses a monolithic row database sync that causes heavy latency overhead (~4.2s response time) under high multi-tenant loads.",
        justification:
          "Migrating to a decoupled Redis caching layer alongside sub-table partitions will drop database fetch queries down to sub-millisecond ranges and improve application responsiveness.",
        informationAsset:
          "Production Database / user_sessions & project_activities clusters",
        newChangesRequired:
          "Implement PostgreSQL table indexing on high-frequency reference columns, build secondary query adapters, and roll out cache invalidation workers.",
        benefitsOfChange:
          "Reduces core API query latency by roughly 75%, stabilizes UI dashboard states, and eliminates pipeline execution drops during peak enterprise usage.",
        potentialRisk:
          "Temporary write-locks on active task assignments during production cluster migration cutover windows.",
        impact:
          "Users might face periodic 503 error rates or failed saves when updating milestones concurrently for up to 8 minutes.",
        likelihoodOfRisk: "MEDIUM",
        impactValue: "HIGH",
        riskValue: "HIGH",
        mitigationNotes:
          "Isolate active sessions prior to migration execution, route traffic through read-only fallback replication points, and schedule script execution at 2:00 AM WAT.",
        changeCategory: "HIGH",
        riskBenefitsNotes:
          "While structural migration risks exist, the performance improvements directly shield infrastructure stability from multi-tenant pipeline failures.",
        selectedLevelIds: ["lvl-4"],
      },
      {
        id: "CR-002",
        projectName: "IOMC Reno",
        requestedBy: {
          name: "Busola Alao",
          avatar: "BA",
          isCurrentUser: false,
        },
        changeStatus: "Mid",
        approvalStatus: "Pending",
        dateCreated: "10/08/2024",
      },
      {
        id: "CR-003",
        projectName: "HeirsOne",
        requestedBy: { name: "Odulu Amos", avatar: "OA", isCurrentUser: false },
        changeStatus: "Mid",
        approvalStatus: "Approved",
        dateCreated: "10/08/2024",
      },
      {
        id: "CR-004",
        projectName: "System Dev.",
        requestedBy: {
          name: "Chinedum Odii",
          avatar: "CO",
          isCurrentUser: true,
        },
        changeStatus: "Low",
        approvalStatus: "Approved",
        dateCreated: "10/08/2024",
      },
      {
        id: "CR-005",
        projectName: "Protrack",
        requestedBy: {
          name: "Chinedum Odii",
          avatar: "CO",
          isCurrentUser: true,
        },
        changeStatus: "High",
        approvalStatus: "Pending",
        dateCreated: "10/08/2024",
        typeOfChange: "Fintech UI Gateway Redesign Integration",
        presentSituation:
          "Payment routing selectors lack transparent status indicators, causing occasional duplicate checkout actions.",
        justification:
          "Inject modern modular layout flags to handle synchronous verification layers safely.",
        informationAsset: "Web Frontend Client Bundle / Billing Module Wrapper",
        newChangesRequired:
          "Inject full loading component overlays and disable checkout click tracking hooks on component mounted states.",
        benefitsOfChange:
          "Completely drops user-induced dual invoice generations down to zero percent instances.",
        potentialRisk:
          "Component CSS layout misalignment across older Safari versions.",
        impact: "Slight rendering layout shift on legacy viewport ratios.",
        likelihoodOfRisk: "LOW",
        impactValue: "MEDIUM",
        riskValue: "LOW",
        mitigationNotes:
          "Enforce standard responsive Tailwind flex rules and test compatibility matrices inside staging sandboxes first.",
        changeCategory: "LOW",
        riskBenefitsNotes:
          "The functional enhancements cleanly outweigh minor style variants on edge browsers.",
        selectedLevelIds: ["lvl-2"],
      },
    ];
  };

  // Load data on mount
  useEffect(() => {
    fetchChangeRequests();
  }, []);

  // Filter requests based on active tab
  const displayedRequests = requests.filter((req) => {
    if (activeTab === "my") return req.requestedBy.isCurrentUser;
    return true;
  });

  // Handle opening details modal
  const handleOpenDetails = (row: ChangeRequestItem) => {
    setSelectedRequest(row);
    setIsDetailsModalOpen(true);
    setActiveActionId(null);
  };

  // Handle refresh
  const handleRefresh = () => {
    fetchChangeRequests();
    toast.success("Refreshing change requests...");
  };

  return (
    <div className="relative w-full p-6 mx-auto space-y-6 bg-white max-w-7xl rounded-2xl">
      {/* Top Heading Block Bar */}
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
          {/* Refresh Button */}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            )}
            Refresh
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <ListFilter size={14} className="text-gray-500" /> Filter
            <svg
              className="w-3 h-3 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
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

      {/* Tabs Filter Segment */}
      <div className="flex items-center justify-between pb-1 border-b border-gray-100">
        <div className="flex gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`pb-3 relative transition-colors ${
              activeTab === "all"
                ? "text-blue-600"
                : "text-gray-400 hover:text-gray-600"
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
              activeTab === "my"
                ? "text-blue-600"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            My Requests
            {activeTab === "my" && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
            )}
          </button>
        </div>

        {/* Status indicator */}
        {loading && (
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Loader2 size={12} className="animate-spin" /> Loading...
          </span>
        )}
        {error && <span className="text-xs text-red-500">{error}</span>}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          <span className="ml-2 text-sm text-gray-400">
            Loading change requests...
          </span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-red-500">{error}</p>
          <button
            type="button"
            onClick={handleRefresh}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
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
                    <div className="flex flex-col items-center gap-2">
                      <ClipboardList size={32} className="text-gray-300" />
                      <p className="font-medium">No change requests found</p>
                      <p className="text-xs">
                        Create a new change request to get started
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedRequests.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-gray-50/30"
                  >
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
                        <Flag size={11} fill="currentColor" />{" "}
                        {row.changeStatus}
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
                          setActiveActionId(
                            activeActionId === row.id ? null : row.id,
                          )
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
                          <div className="absolute z-20 w-32 py-1 mt-1 text-left duration-100 bg-white border border-gray-100 rounded-lg shadow-md right-4 animate-in fade-in zoom-in-95">
                            <button
                              type="button"
                              onClick={() => handleOpenDetails(row)}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold"
                            >
                              View details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsUpdateModalOpen(true);
                                setActiveActionId(null);
                              }}
                              className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold"
                            >
                              Update status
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

      {/* Embedded Dialog Modules */}
      <ChangeRequestUpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
      />

      <ChangeRequestDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedRequest(null);
        }}
        requestData={selectedRequest}
      />
    </div>
  );
}
