// src/app/(dashboard)/dashboard/changeRequest/edit/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2, ArrowLeft } from "lucide-react";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { updateChangeRequest } from "@/actions/change-request/updateChangeRequest";
import { toast } from "react-hot-toast";

const inputClass =
  "w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3 py-2 text-sm text-[var(--pt-text)] outline-none transition-all placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]";

const labelClass = "mb-1 block text-sm font-medium text-[var(--pt-text)]";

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
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-muted)]" />
        <span className="ml-2 text-sm text-[var(--pt-muted)]">
          Loading request details...
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg p-2 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-[var(--pt-text)]">
            Edit Change Request
          </h1>
        </div>
        <span className="text-sm text-[var(--pt-muted)]">ID: {id}</span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm"
      >
        <div>
          <label className={labelClass}>
            Type of Change <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.typeOfChange}
            onChange={(e) => handleChange("typeOfChange", e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Description of Present Situation{" "}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.descOfPresentSituation}
            onChange={(e) =>
              handleChange("descOfPresentSituation", e.target.value)
            }
            rows={3}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Justification of Change <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.justOfChange}
            onChange={(e) => handleChange("justOfChange", e.target.value)}
            rows={3}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            System or Information Asset <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.systemOrAssetToChange}
            onChange={(e) =>
              handleChange("systemOrAssetToChange", e.target.value)
            }
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Details of New Changes Required{" "}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.detailsOfNewChangesRequired}
            onChange={(e) =>
              handleChange("detailsOfNewChangesRequired", e.target.value)
            }
            rows={3}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Benefits of Change</label>
          <textarea
            value={formData.benefitOfChange}
            onChange={(e) => handleChange("benefitOfChange", e.target.value)}
            rows={2}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass}>
              Potential Risk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.potentialRisk}
              onChange={(e) => handleChange("potentialRisk", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className={labelClass}>
              Impact <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.impact}
              onChange={(e) => handleChange("impact", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className={labelClass}>
              Mitigation <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.mitigation}
              onChange={(e) => handleChange("mitigation", e.target.value)}
              rows={2}
              className={inputClass}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass}>Likelihood of Risk</label>
            <select
              value={formData.likelihoodOfRisk}
              onChange={(e) => handleChange("likelihoodOfRisk", e.target.value)}
              className={inputClass}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Impact Value</label>
            <select
              value={formData.impactValue}
              onChange={(e) => handleChange("impactValue", e.target.value)}
              className={inputClass}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Risk Value</label>
            <select
              value={formData.riskValue}
              onChange={(e) => handleChange("riskValue", e.target.value)}
              className={inputClass}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 border-t border-[var(--pt-border)] pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2 text-sm font-medium text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg bg-[var(--pt-btn-primary)] px-4 py-2 text-sm font-medium text-[var(--pt-btn-primary-text)] transition-colors hover:bg-[var(--pt-btn-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            {submitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
