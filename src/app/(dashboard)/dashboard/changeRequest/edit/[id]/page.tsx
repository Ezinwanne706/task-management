// src/app/(dashboard)/dashboard/changeRequest/edit/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { updateChangeRequest } from "@/actions/change-request/updateChangeRequest";
import { toast } from "react-hot-toast";

export default function EditChangeRequestPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    projectId: "",
    typeOfChange: "",
    descOfPresentSituation: "",
    justOfChange: "",
    systemOrAssetToChange: "",
    detailsOfNewChangesRequired: "",
    benefitOfChange: "",
    potentialRisk: "",
    impact: "",
    likelihoodOfRisk: "LOW" as const,
    impactValue: "LOW" as const,
    riskValue: "LOW" as const,
    mitigation: "",
    risks: [] as Array<{
      id?: string;
      category: string;
      benefitOfChange: string;
    }>,
  });

  useEffect(() => {
    if (id) fetchRequestDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchRequestDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getChangeRequestById(id);
      if (result.success && result.data) {
        const data: any = result.data;
        setFormData({
          projectId: data.projectId || "",
          typeOfChange: data.typeOfChange || "",
          // GET uses short names — map into form fields
          descOfPresentSituation:
            data.descOfPresent || data.descOfPresentSituation || "",
          justOfChange: data.justificationOfChange || data.justOfChange || "",
          systemOrAssetToChange:
            data.assetToChange || data.systemOrAssetToChange || "",
          detailsOfNewChangesRequired:
            data.newChangesRequired || data.detailsOfNewChangesRequired || "",
          benefitOfChange: data.benefitsOfChange || data.benefitOfChange || "",
          potentialRisk: data.potentialRisk || "",
          impact: data.impact || "",
          likelihoodOfRisk: data.likelihoodOfRisk || "LOW",
          impactValue: data.impactValue || "LOW",
          riskValue: data.riskValue || "LOW",
          mitigation: data.mitigation || "",
          risks: data.risks || [],
        });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // updateChangeRequest maps these to API field names
      const result = await updateChangeRequest(id, {
        projectId: formData.projectId,
        typeOfChange: formData.typeOfChange,
        descOfPresentSituation: formData.descOfPresentSituation,
        justOfChange: formData.justOfChange,
        systemOrAssetToChange: formData.systemOrAssetToChange,
        detailsOfNewChangesRequired: formData.detailsOfNewChangesRequired,
        benefitOfChange: formData.benefitOfChange,
        potentialRisk: formData.potentialRisk,
        impact: formData.impact,
        likelihoodOfRisk: formData.likelihoodOfRisk,
        impactValue: formData.impactValue,
        riskValue: formData.riskValue,
        mitigation: formData.mitigation,
        risks: formData.risks,
      });

      if (result.success) {
        toast.success(result.message || "Change request updated successfully");
        router.push("/dashboard/changeRequest");
      } else {
        setError(result.message || "Failed to update change request");
        toast.error(result.message || "Failed to update change request");
      }
    } catch {
      setError("Failed to update change request");
      toast.error("Failed to update change request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
        <span className="ml-2 text-sm text-gray-400">
          Loading request details...
        </span>
      </div>
    );
  }

  return (
    <div className="max-w-4xl p-6 mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 text-gray-500 transition-colors rounded-lg hover:text-gray-700 hover:bg-gray-100"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            Edit Change Request
          </h1>
        </div>
        <span className="text-sm text-gray-500">ID: {id}</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-6 bg-white border border-gray-100 shadow-sm rounded-xl"
      >
        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Type of Change <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.typeOfChange}
            onChange={(e) => handleChange("typeOfChange", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Description of Present Situation{" "}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.descOfPresentSituation}
            onChange={(e) =>
              handleChange("descOfPresentSituation", e.target.value)
            }
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Justification of Change <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.justOfChange}
            onChange={(e) => handleChange("justOfChange", e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            System or Information Asset <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.systemOrAssetToChange}
            onChange={(e) =>
              handleChange("systemOrAssetToChange", e.target.value)
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Details of New Changes Required{" "}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.detailsOfNewChangesRequired}
            onChange={(e) =>
              handleChange("detailsOfNewChangesRequired", e.target.value)
            }
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Benefits of Change
          </label>
          <textarea
            value={formData.benefitOfChange}
            onChange={(e) => handleChange("benefitOfChange", e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Potential Risk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.potentialRisk}
              onChange={(e) => handleChange("potentialRisk", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Impact <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.impact}
              onChange={(e) => handleChange("impact", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Mitigation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.mitigation}
              onChange={(e) => handleChange("mitigation", e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Likelihood of Risk
            </label>
            <select
              value={formData.likelihoodOfRisk}
              onChange={(e) => handleChange("likelihoodOfRisk", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Impact Value
            </label>
            <select
              value={formData.impactValue}
              onChange={(e) => handleChange("impactValue", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Risk Value
            </label>
            <select
              value={formData.riskValue}
              onChange={(e) => handleChange("riskValue", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-600 border border-red-200 rounded-lg bg-red-50">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
