"use client";

import React, { useState, useEffect } from "react";
import { X, Clipboard, Loader2 } from "lucide-react";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { toast } from "react-hot-toast";

interface ChangeRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestId: string | null;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 duration-200 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="bg-gray-100 rounded-xl w-full max-w-5xl shadow-2xl border border-gray-200 overflow-hidden relative z-10 flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-200">
        <div className="relative flex items-center justify-between p-4 bg-white border-b border-gray-200 pr-14 shrink-0">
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
            className="absolute top-3 right-4 p-1.5 text-gray-400 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20 bg-white">
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
            <span className="ml-2 text-sm text-gray-400">
              Loading request details...
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-12 bg-white">
            <p className="text-red-500">{error}</p>
            <button
              type="button"
              onClick={fetchRequestDetails}
              className="px-4 py-2 mt-4 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && requestData && (
          <div className="p-6 space-y-5 overflow-y-auto text-xs font-medium text-gray-800 bg-white">
            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Name of person originating request:
              </div>
              <div className="border border-t-0 border-gray-300 p-3 bg-white min-h-[38px] text-gray-900 font-semibold">
                {originatorName} —{" "}
                {requestData.createdAt
                  ? new Date(requestData.createdAt).toLocaleDateString("en-GB")
                  : "N/A"}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Type of Change
              </div>
              <div className="p-3 font-medium text-gray-700 bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.typeOfChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Description of the present situation that require change.
              </div>
              <div className="p-3 font-medium text-gray-700 whitespace-pre-wrap bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.descOfPresent)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Justification of the change
              </div>
              <div className="p-3 font-medium text-gray-700 whitespace-pre-wrap bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.justificationOfChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                System or information asset to be changed
              </div>
              <div className="p-3 font-medium text-gray-700 bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.assetToChange)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Details of New Change(s) Required
              </div>
              <div className="p-3 font-medium text-gray-700 whitespace-pre-wrap bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.newChangesRequired)}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Business Case / Benefits of change
              </div>
              <div className="p-3 font-medium text-gray-700 whitespace-pre-wrap bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.benefitsOfChange, "Not specified")}
              </div>
            </div>

            {/* Risk Information — ALL risks */}
            <div className="pt-2 space-y-2">
              <h3 className="text-sm font-bold text-center text-gray-900">
                Risk Information
              </h3>

              <div className="overflow-x-auto bg-white border border-gray-300">
                <table className="w-full text-left border-collapse min-w-[600px]">
                  <thead>
                    <tr className="bg-gray-600 text-white text-[10px] font-bold uppercase border border-gray-600">
                      <th className="py-2 px-3 border border-gray-300 w-[8%]">
                        #
                      </th>
                      <th className="py-2 px-3 border border-gray-300 w-[28%]">
                        Potential Risk
                      </th>
                      <th className="py-2 px-2 border border-gray-300 text-center w-[14%]">
                        Likelihood
                      </th>
                      <th className="py-2 px-3 border border-gray-300 w-[28%]">
                        Impact
                      </th>
                      <th className="py-2 px-2 border border-gray-300 text-center w-[12%]">
                        Risk Value
                      </th>
                      <th className="py-2 px-2 border border-gray-300 text-center w-[10%]">
                        Category
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-300 text-[11px] text-gray-800 font-medium">
                    {risks.length > 0 ? (
                      risks.map((risk, index) => (
                        <tr
                          key={risk.id || index}
                          className="transition-colors hover:bg-gray-50/50"
                        >
                          <td className="p-2.5 border border-gray-300 text-center">
                            {index + 1}
                          </td>
                          <td className="p-2.5 border border-gray-300 leading-tight">
                            {getDisplayValue(
                              risk.potentialRisk ||
                                risk.description ||
                                risk.benefitOfChange ||
                                requestData.potentialRisk,
                            )}
                          </td>
                          <td className="p-2 font-bold text-center border border-gray-300">
                            {getDisplayValue(
                              risk.likelihoodOfRisk ||
                                requestData.likelihoodOfRisk,
                            )}
                          </td>
                          <td className="p-2.5 border border-gray-300 leading-tight text-gray-600">
                            {getDisplayValue(risk.impact || requestData.impact)}
                          </td>
                          <td className="p-2 font-bold text-center border border-gray-300">
                            {getDisplayValue(
                              risk.riskValue ||
                                risk.category ||
                                requestData.riskValue,
                            )}
                          </td>
                          <td className="p-2 text-center border border-gray-300">
                            {getDisplayValue(
                              risk.category || requestData.riskValue,
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="p-2.5 border border-gray-300 text-center">
                          1
                        </td>
                        <td className="p-2.5 border border-gray-300">
                          {getDisplayValue(requestData.potentialRisk)}
                        </td>
                        <td className="p-2 font-bold text-center border border-gray-300">
                          {getDisplayValue(requestData.likelihoodOfRisk)}
                        </td>
                        <td className="p-2.5 border border-gray-300 text-gray-600">
                          {getDisplayValue(requestData.impact)}
                        </td>
                        <td className="p-2 font-bold text-center border border-gray-300">
                          {getDisplayValue(requestData.riskValue)}
                        </td>
                        <td className="p-2 text-center border border-gray-300">
                          {getDisplayValue(requestData.riskValue)}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Category of the change (Low, Medium, High)
              </div>
              <div className="p-3 font-bold text-gray-900 bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.riskValue, "Not specified")}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Mitigation / Fallback procedures
              </div>
              <div className="p-3 font-medium text-gray-600 whitespace-pre-wrap bg-white border border-t-0 border-gray-300">
                {getDisplayValue(requestData.mitigation, "Not specified")}
              </div>
            </div>

            {/* Approval Level + Groups */}
            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Approval Level
              </div>
              <div className="p-3 font-medium text-gray-800 bg-white border border-t-0 border-gray-300">
                {getDisplayValue(approvalLevelId, "Not specified")}
              </div>
            </div>

            <div className="space-y-0">
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Approval Groups
              </div>
              <div className="p-3 font-medium text-gray-800 bg-white border border-t-0 border-gray-300">
                {approvalGroups.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {approvalGroups.map((g: any, i: number) => (
                      <span
                        key={g.id || i}
                        className="inline-flex px-2 py-0.5 bg-gray-100 border border-gray-200 rounded-md text-[11px] font-semibold text-gray-700"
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
              <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
                Approval Status
              </div>
              <div className="p-3 font-bold text-gray-900 bg-white border border-t-0 border-gray-300">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    requestData.approvalStatus === "APPROVED"
                      ? "bg-green-100 text-green-700"
                      : requestData.approvalStatus === "DECLINED"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {requestData.approvalStatus || "PENDING"}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end p-3 border-t border-gray-200 bg-gray-50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-gray-600 transition-colors bg-white border border-gray-300 rounded-lg shadow-xs hover:bg-gray-50"
          >
            Close Document View
          </button>
        </div>
      </div>
    </div>
  );
}
