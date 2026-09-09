"use client";

import React, { useState, useEffect } from "react";
import { X, Clipboard, Loader2 } from "lucide-react";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { toast } from "react-hot-toast";
import {
  PriorityBadge,
  ApprovalStatusBadge,
  type Priority,
  type ApprovalStatus,
} from "@/components/common/StatusBadge";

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

export default function ChangeRequestDetailsModal({
  isOpen,
  onClose,
  requestId,
}: ChangeRequestDetailsModalProps) {
  const [loading, setLoading] = useState(false);
  const [requestData, setRequestData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && requestId) {
      fetchRequestDetails();
    }
  }, [isOpen, requestId]);

  const fetchRequestDetails = async () => {
    if (!requestId) return;

    setLoading(true);
    setError(null);
    try {
      const result = await getChangeRequestById(requestId);
      if (result.success && result.data) {
        setRequestData(result.data);
      } else {
        setError(result.message || "Failed to load request details");
        toast.error(result.message || "Failed to load request details");
      }
    } catch {
      setError("Failed to load request details");
      toast.error("Failed to load request details");
    } finally {
      setLoading(false);
    }
  };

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

  const approvalLevelId =
    requestData?.approvalLevelId ||
    requestData?.approvalLevel ||
    requestData?.approvalLevelID ||
    null;

  const approvalGroups: any[] =
    requestData?.approvalGroups ||
    requestData?.approvalLevel?.approvalGroups ||
    requestData?.groups ||
    [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 duration-200 backdrop-blur-xs animate-in fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-gray-200 bg-gray-100 shadow-2xl duration-200 animate-in zoom-in-95">
        <div className="relative flex shrink-0 items-center justify-between border-b border-gray-200 bg-white p-4 pr-14">
          <div className="flex items-center gap-2.5 text-gray-900">
            <Clipboard size={18} className="text-gray-600" />
            <h2 className="text-sm font-bold tracking-tight">
              Change Request Document —{" "}
              {requestData?.projectName ||
                requestData?.projectId ||
                "Loading..."}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-3 rounded-lg border border-gray-200 bg-gray-50 p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={14} />
          </button>
        </div>

        {loading && (
          <div className="flex items-center justify-center bg-white py-20">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            <span className="ml-2 text-sm text-gray-400">
              Loading request details...
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center bg-white py-12">
            <p className="text-red-500">{error}</p>
            <button
              type="button"
              onClick={fetchRequestDetails}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && requestData && (
          <div className="space-y-5 overflow-y-auto bg-white p-6 text-xs font-medium text-gray-800">
            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Name of person originating request:
              </div>
              <div className="min-h-[38px] border border-t-0 border-gray-300 bg-white p-3 font-semibold text-gray-900">
                {originatorName} —{" "}
                {requestData.createdAt
                  ? new Date(requestData.createdAt).toLocaleDateString("en-GB")
                  : "N/A"}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Type of Change
              </div>
              <div className="border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-700">
                {getDisplayValue(requestData.typeOfChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Description of the present situation that require change.
              </div>
              <div className="whitespace-pre-wrap border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-700">
                {getDisplayValue(requestData.descOfPresent)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Justification of the change
              </div>
              <div className="whitespace-pre-wrap border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-700">
                {getDisplayValue(requestData.justificationOfChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                System or information asset to be changed
              </div>
              <div className="border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-700">
                {getDisplayValue(requestData.assetToChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Details of New Change(s) Required
              </div>
              <div className="whitespace-pre-wrap border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-700">
                {getDisplayValue(requestData.newChangesRequired)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Business Case / Benefits of change
              </div>
              <div className="whitespace-pre-wrap border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-700">
                {getDisplayValue(requestData.benefitsOfChange, "Not specified")}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <h3 className="text-center text-sm font-bold text-gray-900">
                Risk Information
              </h3>

              <div className="overflow-x-auto border border-gray-300 bg-white">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead>
                    <tr className="border border-gray-600 bg-gray-600 text-[10px] font-bold uppercase text-white">
                      <th className="w-[8%] border border-gray-300 px-3 py-2">
                        #
                      </th>
                      <th className="w-[28%] border border-gray-300 px-3 py-2">
                        Potential Risk
                      </th>
                      <th className="w-[14%] border border-gray-300 px-2 py-2 text-center">
                        Likelihood
                      </th>
                      <th className="w-[28%] border border-gray-300 px-3 py-2">
                        Impact
                      </th>
                      <th className="w-[12%] border border-gray-300 px-2 py-2 text-center">
                        Risk Value
                      </th>
                      <th className="w-[10%] border border-gray-300 px-2 py-2 text-center">
                        Category
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-300 text-[11px] font-medium text-gray-800">
                    {risks.length > 0 ? (
                      risks.map((risk, index) => (
                        <tr
                          key={risk.id || index}
                          className="transition-colors hover:bg-gray-50/50"
                        >
                          <td className="border border-gray-300 p-2.5 text-center">
                            {index + 1}
                          </td>
                          <td className="border border-gray-300 p-2.5 leading-tight">
                            {getDisplayValue(
                              risk.potentialRisk ||
                                risk.description ||
                                risk.benefitOfChange ||
                                requestData.potentialRisk,
                            )}
                          </td>
                          <td className="border border-gray-300 p-2 text-center">
                            <div className="flex justify-center">
                              <PriorityBadge
                                priority={toPriority(
                                  risk.likelihoodOfRisk ||
                                    requestData.likelihoodOfRisk,
                                )}
                              />
                            </div>
                          </td>
                          <td className="border border-gray-300 p-2.5 leading-tight text-gray-600">
                            {getDisplayValue(risk.impact || requestData.impact)}
                          </td>
                          <td className="border border-gray-300 p-2 text-center">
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
                          <td className="border border-gray-300 p-2 text-center">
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
                        <td className="border border-gray-300 p-2.5 text-center">
                          1
                        </td>
                        <td className="border border-gray-300 p-2.5">
                          {getDisplayValue(requestData.potentialRisk)}
                        </td>
                        <td className="border border-gray-300 p-2 text-center">
                          <div className="flex justify-center">
                            <PriorityBadge
                              priority={toPriority(
                                requestData.likelihoodOfRisk,
                              )}
                            />
                          </div>
                        </td>
                        <td className="border border-gray-300 p-2.5 text-gray-600">
                          {getDisplayValue(requestData.impact)}
                        </td>
                        <td className="border border-gray-300 p-2 text-center">
                          <div className="flex justify-center">
                            <PriorityBadge
                              priority={toPriority(requestData.riskValue)}
                            />
                          </div>
                        </td>
                        <td className="border border-gray-300 p-2 text-center">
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
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Category of the change (Low, Medium, High)
              </div>
              <div className="border border-t-0 border-gray-300 bg-white p-3">
                <PriorityBadge priority={toPriority(requestData.riskValue)} />
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Mitigation / Fallback procedures
              </div>
              <div className="whitespace-pre-wrap border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-600">
                {getDisplayValue(requestData.mitigation, "Not specified")}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Approval Level
              </div>
              <div className="border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-800">
                {getDisplayValue(approvalLevelId, "Not specified")}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Approval Groups
              </div>
              <div className="border border-t-0 border-gray-300 bg-white p-3 font-medium text-gray-800">
                {approvalGroups.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {approvalGroups.map((g: any, i: number) => (
                      <span
                        key={g.id || i}
                        className="inline-flex rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700"
                      >
                        {g.name || g.groupName || g.id || "Group"}
                      </span>
                    ))}
                  </div>
                ) : (
                  "Not specified"
                )}
              </div>
            </div>

            <div className="space-y-0">
              <div className="border border-gray-600 bg-gray-600 px-3 py-1.5 font-bold text-white">
                Approval Status
              </div>
              <div className="border border-t-0 border-gray-300 bg-white p-3">
                <ApprovalStatusBadge
                  status={toApprovalStatus(requestData.approvalStatus)}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex shrink-0 justify-end border-t border-gray-200 bg-gray-50 p-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-600 shadow-xs transition-colors hover:bg-gray-50"
          >
            Close Document View
          </button>
        </div>
      </div>
    </div>
  );
}
