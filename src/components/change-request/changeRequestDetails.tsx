"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Clipboard, Loader2 } from "lucide-react";
import Cookies from "js-cookie";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { toast } from "react-hot-toast";
import {
  PriorityBadge,
  ApprovalStatusBadge,
  type Priority,
  type ApprovalStatus,
} from "@/components/common/StatusBadge";
import { fetchData } from "@/utils/fetchData";

interface ChangeRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestId: string | null;
}

function toPriority(value?: string | null): Priority {
  const v = String(value || "")
    .toUpperCase()
    .trim();
  if (v === "HIGH" || v === "CRITICAL") return "HIGH";
  if (v === "MID" || v === "MEDIUM" || v === "MED") return "MID";
  return "LOW";
}

function toApprovalStatus(value?: string | null): ApprovalStatus {
  const v = String(value || "")
    .toUpperCase()
    .trim();
  if (v === "APPROVED") return "APPROVED";
  if (v === "DECLINED" || v === "REJECTED") return "DECLINED";
  return "PENDING";
}

function formatApprovalLevelLabel(raw?: string | number | null): string {
  if (raw == null || raw === "") return "";
  return String(raw).trim();
}

type ResolvedLevel = {
  id: string;
  label: string;
  groups: { id?: string; name: string }[];
};

function parseLevelItem(level: any, fallbackId: string): ResolvedLevel | null {
  if (!level || typeof level !== "object") return null;

  const typeRaw =
    level.approvalLevelType ??
    level.levelType ??
    level.name ??
    level.levelName ??
    level.type;

  const groupsRaw =
    level.approvalGroups ||
    level.groups ||
    level.assignedGroups ||
    level.approvalGroupList ||
    [];

  const groups = Array.isArray(groupsRaw)
    ? groupsRaw
        .map((g: any) => {
          if (typeof g === "string") return { id: g, name: g };
          return {
            id: g?.id,
            name:
              g?.name ||
              g?.groupName ||
              g?.title ||
              (g?.id ? String(g.id) : ""),
          };
        })
        .filter((g: { name: string }) => Boolean(g.name))
    : [];

  const label = formatApprovalLevelLabel(typeRaw);
  return {
    id: String(level.id || fallbackId),
    label: label || String(fallbackId),
    groups,
  };
}

async function resolveApprovalLevelFromList(
  levelId: string,
  organizationId?: string,
): Promise<ResolvedLevel | null> {
  const BASE_URL = (
    process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || ""
  ).replace(/\/+$/, "");
  if (!BASE_URL || !levelId) return null;

  const token = Cookies.get("accessToken");
  const orgId = organizationId || Cookies.get("organizationId") || "";

  try {
    const allItems: any[] = [];

    for (const page of [1, 2, 3, 4, 5]) {
      const query = new URLSearchParams();
      if (orgId) query.set("organizationId", orgId);
      query.set("currentPage", String(page));
      query.set("pageSize", "100");
      query.set("sortBy", "createdAt");
      query.set("sortOrder", "ASC");

      const listRes = await fetchData<any>(
        `${BASE_URL}/api/v1/approval-levels?${query.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
          skipCurrentDayFilter: true,
        },
      );

      const pageItems: any[] = Array.isArray(listRes?.data?.items)
        ? listRes.data.items
        : Array.isArray(listRes?.data?.approvalLevels)
          ? listRes.data.approvalLevels
          : Array.isArray(listRes?.data)
            ? listRes.data
            : [];

      allItems.push(...pageItems);

      const totalPages = listRes?.data?.totalPages;
      if (typeof totalPages === "number" && page >= totalPages) break;
      if (pageItems.length < 100) break;
    }

    const match = allItems.find((item) => String(item?.id) === String(levelId));
    if (match) return parseLevelItem(match, levelId);
  } catch {
    return null;
  }

  return null;
}

/** Label row — works in light & dark without harsh white/black inversion */
const sectionHead =
  "rounded-t-md border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-3 py-1.5 text-[11px] font-bold text-[var(--pt-text)]";
/** Value row */
const sectionBody =
  "rounded-b-md border border-t-0 border-[var(--pt-border)] bg-[var(--pt-surface)] p-3 text-[12px] font-medium text-[var(--pt-text)]";

export default function ChangeRequestDetailsModal({
  isOpen,
  onClose,
  requestId,
}: ChangeRequestDetailsModalProps) {
  const [loading, setLoading] = useState(false);
  const [requestData, setRequestData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolvedLevel, setResolvedLevel] = useState<ResolvedLevel | null>(
    null,
  );
  const [loadingLevel, setLoadingLevel] = useState(false);

  const fetchRequestDetails = useCallback(async () => {
    if (!requestId) return;

    setLoading(true);
    setError(null);
    setResolvedLevel(null);

    try {
      const result = await getChangeRequestById(requestId);

      if (!result.success || !result.data) {
        setError(result.message || "Failed to load request details");
        toast.error(result.message || "Failed to load request details");
        return;
      }

      setRequestData(result.data);

      const data = result.data as any;
      const approvalLevel = data.approvalLevel;
      const approvalLevelObject =
        approvalLevel !== null && typeof approvalLevel === "object"
          ? approvalLevel
          : null;

      const levelIdRaw =
        data.approvalLevelId ??
        (typeof approvalLevel === "string" || typeof approvalLevel === "number"
          ? approvalLevel
          : approvalLevelObject?.id);

      const levelId =
        levelIdRaw != null && String(levelIdRaw) !== "undefined"
          ? String(levelIdRaw)
          : "";

      if (
        approvalLevelObject &&
        (approvalLevelObject.approvalLevelType ||
          approvalLevelObject.levelType ||
          approvalLevelObject.name)
      ) {
        const nestedGroups =
          data.approvalGroups ||
          approvalLevelObject.approvalGroups ||
          approvalLevelObject.groups ||
          [];

        setResolvedLevel({
          id: String(approvalLevelObject.id || levelId || ""),
          label:
            formatApprovalLevelLabel(
              approvalLevelObject.approvalLevelType ??
                approvalLevelObject.levelType ??
                approvalLevelObject.name,
            ) || levelId,
          groups: Array.isArray(nestedGroups)
            ? nestedGroups
                .map((g: any) => ({
                  id: g?.id,
                  name: g?.name || g?.groupName || "Group",
                }))
                .filter((g: { name: string }) => Boolean(g.name))
            : [],
        });
        return;
      }

      if (levelId) {
        setLoadingLevel(true);
        const orgId =
          Cookies.get("organizationId") || data.organizationId || undefined;
        const resolved = await resolveApprovalLevelFromList(levelId, orgId);
        setResolvedLevel(
          resolved || {
            id: levelId,
            label: levelId,
            groups: [],
          },
        );
        setLoadingLevel(false);
      }
    } catch {
      setError("Failed to load request details");
      toast.error("Failed to load request details");
    } finally {
      setLoading(false);
      setLoadingLevel(false);
    }
  }, [requestId]);

  useEffect(() => {
    if (isOpen && requestId) {
      fetchRequestDetails();
    }
  }, [isOpen, requestId, fetchRequestDetails]);

  if (!isOpen) return null;

  const getDisplayValue = (value: any, fallback: string = "N/A") => {
    if (value === null || value === undefined || value === "") return fallback;
    return value;
  };

  const originatorName =
    requestData?.createdByName || requestData?.createdBy || "Unknown";

  const risks: any[] = Array.isArray(requestData?.risks)
    ? requestData.risks
    : [];

  const approvalLevelLabel =
    resolvedLevel?.label ||
    formatApprovalLevelLabel(
      requestData?.approvalLevelType ||
        requestData?.approvalLevel?.approvalLevelType,
    ) ||
    getDisplayValue(
      requestData?.approvalLevelId || requestData?.approvalLevel,
      "Not specified",
    );

  const approvalGroups: { id?: string; name: string }[] = resolvedLevel?.groups
    ?.length
    ? resolvedLevel.groups
    : Array.isArray(requestData?.approvalGroups)
      ? requestData.approvalGroups.map((g: any) => ({
          id: g.id,
          name: g.name || g.groupName || "Group",
        }))
      : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs duration-200 animate-in fade-in">
      <div className="fixed inset-0" onClick={onClose} aria-hidden />

      <div className="relative z-10 flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-2xl duration-200 animate-in zoom-in-95">
        {/* Title bar */}
        <div className="relative flex shrink-0 items-center justify-between border-b border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 pr-14">
          <div className="flex min-w-0 items-center gap-2.5 text-[var(--pt-text)]">
            <Clipboard size={18} className="shrink-0 text-[var(--pt-muted)]" />
            <h2 className="truncate text-sm font-bold tracking-tight">
              Change Request Document —{" "}
              {requestData?.projectName ||
                requestData?.projectId ||
                "Loading..."}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-4 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-1.5 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-accent-soft)] hover:text-[var(--pt-text)]"
          >
            <X size={14} />
          </button>
        </div>

        {loading && (
          <div className="flex items-center justify-center bg-[var(--pt-surface)] py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-accent)]" />
            <span className="ml-2 text-sm text-[var(--pt-muted)]">
              Loading request details...
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center bg-[var(--pt-surface)] py-12">
            <p className="text-red-500 dark:text-red-400">{error}</p>
            <button
              type="button"
              onClick={fetchRequestDetails}
              className="mt-4 rounded-lg bg-[var(--pt-accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && requestData && (
          <div className="space-y-4 overflow-y-auto bg-[var(--pt-surface)] p-5 text-xs font-medium text-[var(--pt-text)] sm:p-6">
            <div className="space-y-0">
              <div className={sectionHead}>
                Name of person originating request:
              </div>
              <div className={`${sectionBody} min-h-[38px] font-semibold`}>
                {originatorName} —{" "}
                {requestData.createdAt
                  ? new Date(requestData.createdAt).toLocaleDateString("en-GB")
                  : "N/A"}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>Type of Change</div>
              <div className={sectionBody}>
                {getDisplayValue(requestData.typeOfChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>
                Description of the present situation that require change.
              </div>
              <div className={`${sectionBody} whitespace-pre-wrap`}>
                {getDisplayValue(requestData.descOfPresent)}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>Justification of the change</div>
              <div className={`${sectionBody} whitespace-pre-wrap`}>
                {getDisplayValue(requestData.justificationOfChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>
                System or information asset to be changed
              </div>
              <div className={sectionBody}>
                {getDisplayValue(requestData.assetToChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>
                Details of New Change(s) Required
              </div>
              <div className={`${sectionBody} whitespace-pre-wrap`}>
                {getDisplayValue(requestData.newChangesRequired)}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>
                Business Case / Benefits of change
              </div>
              <div className={`${sectionBody} whitespace-pre-wrap`}>
                {getDisplayValue(requestData.benefitsOfChange, "Not specified")}
              </div>
            </div>

            {/* Risk table */}
            <div className="space-y-2 pt-2">
              <h3 className="text-center text-sm font-bold text-[var(--pt-text)]">
                Risk Information
              </h3>
              <div className="overflow-x-auto rounded-md border border-[var(--pt-border)] bg-[var(--pt-surface)]">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[var(--pt-surface-hover)] text-[10px] font-bold uppercase text-[var(--pt-text)]">
                      <th className="w-[8%] border border-[var(--pt-border)] px-3 py-2">
                        #
                      </th>
                      <th className="w-[28%] border border-[var(--pt-border)] px-3 py-2">
                        Potential Risk
                      </th>
                      <th className="w-[14%] border border-[var(--pt-border)] px-2 py-2 text-center">
                        Likelihood
                      </th>
                      <th className="w-[28%] border border-[var(--pt-border)] px-3 py-2">
                        Impact
                      </th>
                      <th className="w-[12%] border border-[var(--pt-border)] px-2 py-2 text-center">
                        Risk Value
                      </th>
                      <th className="w-[10%] border border-[var(--pt-border)] px-2 py-2 text-center">
                        Category
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--pt-border)] text-[11px] font-medium text-[var(--pt-text)]">
                    {risks.length > 0 ? (
                      risks.map((risk, index) => (
                        <tr
                          key={risk.id || index}
                          className="transition-colors hover:bg-[var(--pt-surface-hover)]"
                        >
                          <td className="border border-[var(--pt-border)] p-2.5 text-center">
                            {index + 1}
                          </td>
                          <td className="border border-[var(--pt-border)] p-2.5 leading-tight">
                            {getDisplayValue(
                              risk.potentialRisk ||
                                risk.description ||
                                risk.benefitOfChange ||
                                requestData.potentialRisk,
                            )}
                          </td>
                          <td className="border border-[var(--pt-border)] p-2 text-center">
                            <div className="flex justify-center">
                              <PriorityBadge
                                priority={toPriority(
                                  risk.likelihoodOfRisk ||
                                    requestData.likelihoodOfRisk,
                                )}
                              />
                            </div>
                          </td>
                          <td className="border border-[var(--pt-border)] p-2.5 leading-tight text-[var(--pt-muted)]">
                            {getDisplayValue(risk.impact || requestData.impact)}
                          </td>
                          <td className="border border-[var(--pt-border)] p-2 text-center">
                            <div className="flex justify-center">
                              <PriorityBadge
                                priority={toPriority(
                                  risk.riskValue ||
                                    risk.category ||
                                    requestData.riskValue,
                                )}
                              />
                            </div>
                          </td>
                          <td className="border border-[var(--pt-border)] p-2 text-center">
                            <div className="flex justify-center">
                              <PriorityBadge
                                priority={toPriority(
                                  risk.category || requestData.riskValue,
                                )}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="border border-[var(--pt-border)] p-2.5 text-center">
                          1
                        </td>
                        <td className="border border-[var(--pt-border)] p-2.5">
                          {getDisplayValue(requestData.potentialRisk)}
                        </td>
                        <td className="border border-[var(--pt-border)] p-2 text-center">
                          <div className="flex justify-center">
                            <PriorityBadge
                              priority={toPriority(
                                requestData.likelihoodOfRisk,
                              )}
                            />
                          </div>
                        </td>
                        <td className="border border-[var(--pt-border)] p-2.5 text-[var(--pt-muted)]">
                          {getDisplayValue(requestData.impact)}
                        </td>
                        <td className="border border-[var(--pt-border)] p-2 text-center">
                          <div className="flex justify-center">
                            <PriorityBadge
                              priority={toPriority(requestData.riskValue)}
                            />
                          </div>
                        </td>
                        <td className="border border-[var(--pt-border)] p-2 text-center">
                          <div className="flex justify-center">
                            <PriorityBadge
                              priority={toPriority(requestData.riskValue)}
                            />
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>
                Category of the change (Low, Medium, High)
              </div>
              <div className={sectionBody}>
                <PriorityBadge priority={toPriority(requestData.riskValue)} />
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>
                Mitigation / Fallback procedures
              </div>
              <div
                className={`${sectionBody} whitespace-pre-wrap text-[var(--pt-muted)]`}
              >
                {getDisplayValue(requestData.mitigation, "Not specified")}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>Approval Level</div>
              <div className={sectionBody}>
                {loadingLevel ? (
                  <span className="inline-flex items-center gap-2 text-[var(--pt-muted)]">
                    <Loader2 size={14} className="animate-spin" /> Loading
                    level...
                  </span>
                ) : (
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-[var(--pt-text)]">
                      {approvalLevelLabel}
                    </span>
                    {resolvedLevel?.id &&
                      resolvedLevel.label !== resolvedLevel.id && (
                        <span className="text-[10px] font-medium text-[var(--pt-muted)]">
                          {resolvedLevel.id}
                        </span>
                      )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>Approval Groups</div>
              <div className={sectionBody}>
                {loadingLevel ? (
                  <span className="text-[var(--pt-muted)]">
                    Loading groups...
                  </span>
                ) : approvalGroups.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {approvalGroups.map((g, i) => (
                      <span
                        key={g.id || i}
                        className="inline-flex rounded-md border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-2 py-0.5 text-[11px] font-semibold text-[var(--pt-text)]"
                      >
                        {g.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[var(--pt-muted)]">Not specified</span>
                )}
              </div>
            </div>

            <div className="space-y-0">
              <div className={sectionHead}>Approval Status</div>
              <div className={sectionBody}>
                <ApprovalStatusBadge
                  status={toApprovalStatus(requestData.approvalStatus)}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex shrink-0 justify-end border-t border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2 text-xs font-bold text-[var(--pt-muted)] shadow-xs transition-colors hover:bg-[var(--pt-accent-soft)] hover:text-[var(--pt-text)]"
          >
            Close Document View
          </button>
        </div>
      </div>
    </div>
  );
}
