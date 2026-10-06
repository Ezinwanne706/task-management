// src/components/change-request/changeRequestForm.tsx
"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import RequestInfoSection from "@/components/change-request/requestInfo";
import RiskMitigationSection from "@/components/change-request/riskMitigation";
import ApproversSection from "@/components/change-request/approvers";
import {
  createChangeRequest,
  CreateChangeRequestPayload,
} from "@/actions/change-request/postChangeRequest";

function ReviewConfirmSection({
  formData,
  onEditStep,
}: {
  readonly formData: any;
  readonly onEditStep: (step: number) => void;
}) {
  return (
    <div className="space-y-6 duration-200 animate-in fade-in">
      <div className="mb-4 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4">
        <h3 className="text-sm font-semibold text-[var(--pt-text)]">
          Review Summary
        </h3>
        <p className="mt-0.5 text-xs text-[var(--pt-muted)]">
          Please review all data points before executing submission.
        </p>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--pt-border)] pb-2">
          <h4 className="text-sm font-bold text-[var(--pt-text)]">
            1. Request Information
          </h4>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="text-xs font-bold text-[var(--pt-accent)] hover:underline"
          >
            Edit
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
              Project Name
            </span>
            <p className="font-medium text-[var(--pt-text)]">
              {formData.projectName || "—"}
            </p>
          </div>
          <div>
            <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
              Type of Change
            </span>
            <p className="font-medium text-[var(--pt-text)]">
              {formData.typeOfChange || "—"}
            </p>
          </div>
          <div className="col-span-2">
            <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
              Present Situation Description
            </span>
            <p className="whitespace-pre-wrap rounded-lg bg-[var(--pt-surface-hover)] p-2 text-[var(--pt-text)]">
              {formData.presentSituation || "—"}
            </p>
          </div>
          <div className="col-span-2">
            <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
              Justification
            </span>
            <p className="whitespace-pre-wrap rounded-lg bg-[var(--pt-surface-hover)] p-2 text-[var(--pt-text)]">
              {formData.justification || "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--pt-border)] pb-2">
          <h4 className="text-sm font-bold text-[var(--pt-text)]">
            2. Risk & Mitigation
          </h4>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="text-xs font-bold text-[var(--pt-accent)] hover:underline"
          >
            Edit
          </button>
        </div>

        {formData.riskEntries && formData.riskEntries.length > 0 ? (
          <div className="space-y-4">
            {formData.riskEntries.map((risk: any, index: number) => (
              <div
                key={risk.id || index}
                className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3"
              >
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="col-span-2">
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Potential Risk #{index + 1}
                    </span>
                    <p className="font-medium text-[var(--pt-text)]">
                      {risk.potentialRisk || "—"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Impact
                    </span>
                    <p className="font-medium text-[var(--pt-text)]">
                      {risk.impact || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Likelihood
                    </span>
                    <p className="font-bold uppercase text-green-700 dark:text-green-400">
                      {risk.likelihoodOfRisk || "LOW"}
                    </p>
                  </div>
                  <div>
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Impact Value
                    </span>
                    <p className="font-bold uppercase text-green-700 dark:text-green-400">
                      {risk.impactValue || "LOW"}
                    </p>
                  </div>
                  <div>
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Risk Value
                    </span>
                    <p className="font-bold uppercase text-green-700 dark:text-green-400">
                      {risk.riskValue || "LOW"}
                    </p>
                  </div>
                  <div>
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Change Category
                    </span>
                    <p className="font-bold uppercase text-[var(--pt-text)]">
                      {formData.changeCategory || "LOW"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                      Mitigation
                    </span>
                    <p className="rounded-lg bg-[var(--pt-surface)] p-2 text-[var(--pt-text)]">
                      {risk.mitigation || "—"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="col-span-3">
              <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                Potential Risk
              </span>
              <p className="font-medium text-[var(--pt-text)]">
                {formData.potentialRisk || "—"}
              </p>
            </div>
            <div className="col-span-3">
              <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                Impact
              </span>
              <p className="font-medium text-[var(--pt-text)]">
                {formData.impact || "—"}
              </p>
            </div>
            <div>
              <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                Likelihood
              </span>
              <p className="font-bold uppercase text-green-700 dark:text-green-400">
                {formData.likelihoodOfRisk || "LOW"}
              </p>
            </div>
            <div>
              <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                Impact Value
              </span>
              <p className="font-bold uppercase text-green-700 dark:text-green-400">
                {formData.impactValue || "LOW"}
              </p>
            </div>
            <div>
              <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                Risk Value
              </span>
              <p className="font-bold uppercase text-green-700 dark:text-green-400">
                {formData.riskValue || "LOW"}
              </p>
            </div>
            <div className="col-span-3">
              <span className="mb-1 block font-semibold uppercase text-[var(--pt-muted)]">
                Mitigation
              </span>
              <p className="rounded-lg bg-[var(--pt-surface-hover)] p-2 text-[var(--pt-text)]">
                {formData.mitigation || "—"}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--pt-border)] pb-2">
          <h4 className="text-sm font-bold text-[var(--pt-text)]">
            3. Selected Approver(s)
          </h4>
          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="text-xs font-bold text-[var(--pt-accent)] hover:underline"
          >
            Edit
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.selectedLevelIds?.length > 0 ? (
            formData.selectedLevelIds.map((id: string) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-3 py-1 text-xs font-medium text-[var(--pt-text)]"
              >
                {id}
              </span>
            ))
          ) : (
            <p className="text-xs italic text-[var(--pt-muted)]">
              No approvers specified.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChangeRequestForm() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [formData, setFormData] = useState({
    projectName: "",
    projectId: "",
    typeOfChange: "",
    presentSituation: "",
    justification: "",
    informationAsset: "",
    newChangesRequired: "",
    benefitsOfChange: "",
    potentialRisk: "",
    impact: "",
    likelihoodOfRisk: "LOW" as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
    impactValue: "LOW" as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
    riskValue: "LOW" as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
    mitigation: "",
    changeCategory: "LOW" as "LOW" | "MEDIUM" | "HIGH",
    riskBenefitsNotes: "",
    riskEntries: [] as Array<{
      id: string;
      potentialRisk: string;
      impact: string;
      likelihoodOfRisk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      impactValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      riskValue: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      mitigation: string;
    }>,
    riskErrors: {} as Record<string, string>,
    selectedLevelIds: [] as string[],
  });

  const steps = [
    { id: 1, label: "Request Information" },
    { id: 2, label: "Risk & Mitigation" },
    { id: 3, label: "Approval" },
    { id: 4, label: "Review & Confirm" },
  ];

  const updateFormData = (fields: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
    if (Object.keys(fields).some((key) => validationErrors[key])) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        Object.keys(fields).forEach((key) => delete newErrors[key]);
        return newErrors;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.projectName.trim())
        errors.projectName = "Project name is required";
      if (!formData.typeOfChange.trim())
        errors.typeOfChange = "Type of change is required";
      if (!formData.presentSituation.trim())
        errors.presentSituation = "Present situation description is required";
      if (!formData.justification.trim())
        errors.justification = "Justification is required";
      if (!formData.informationAsset.trim())
        errors.informationAsset = "Information asset is required";
      if (!formData.newChangesRequired.trim())
        errors.newChangesRequired = "New changes required is required";
      if (!formData.benefitsOfChange.trim())
        errors.benefitsOfChange = "Benefits of change is required";
    }

    if (step === 2) {
      if (formData.riskEntries && formData.riskEntries.length > 0) {
        formData.riskEntries.forEach((risk, index) => {
          if (!risk.potentialRisk?.trim())
            errors[`risk_${index}_potentialRisk`] =
              `Potential risk #${index + 1} is required`;
          if (!risk.impact?.trim())
            errors[`risk_${index}_impact`] = `Impact #${index + 1} is required`;
          if (!risk.mitigation?.trim())
            errors[`risk_${index}_mitigation`] =
              `Mitigation #${index + 1} is required`;
        });
      } else {
        if (!formData.potentialRisk?.trim())
          errors.potentialRisk = "Potential risk is required";
        if (!formData.impact?.trim()) errors.impact = "Impact is required";
        if (!formData.mitigation?.trim())
          errors.mitigation = "Mitigation is required";
      }

      if (!formData.changeCategory)
        errors.changeCategory = "Change category is required";
    }

    if (step === 3) {
      if (
        !formData.selectedLevelIds ||
        formData.selectedLevelIds.length === 0
      ) {
        errors.approvalLevel = "Please select at least one approval level";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      const firstError = document.querySelector(".text-red-500");
      if (firstError) {
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    if (currentStep < 4) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
    setSubmitError(null);
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      if (!formData.projectId) {
        setSubmitError("Please select a valid project before submitting.");
        setCurrentStep(1);
        setIsSubmitting(false);
        return;
      }

      if (
        !formData.selectedLevelIds ||
        formData.selectedLevelIds.length === 0
      ) {
        setSubmitError("Please select at least one approval level.");
        setCurrentStep(3);
        setIsSubmitting(false);
        return;
      }

      const approvalLevelId = formData.selectedLevelIds[0];

      let risksArray: Array<{ category: string; benefitOfChange: string }> = [];

      if (formData.riskEntries && formData.riskEntries.length > 0) {
        risksArray = formData.riskEntries.map((risk) => ({
          category: risk.riskValue || "LOW",
          benefitOfChange: risk.mitigation || "Benefits documented",
        }));
      } else {
        risksArray = [
          {
            category: formData.changeCategory,
            benefitOfChange:
              formData.riskBenefitsNotes || "Benefits documented",
          },
        ];
      }

      const payload: CreateChangeRequestPayload = {
        projectId: formData.projectId,
        typeOfChange: formData.typeOfChange,
        descOfPresent: formData.presentSituation,
        justificationOfChange: formData.justification,
        assetToChange: formData.informationAsset,
        newChangesRequired: formData.newChangesRequired,
        benefitsOfChange: formData.benefitsOfChange,
        potentialRisk:
          formData.riskEntries?.[0]?.potentialRisk || formData.potentialRisk,
        impact: formData.riskEntries?.[0]?.impact || formData.impact,
        likelihoodOfRisk:
          formData.riskEntries?.[0]?.likelihoodOfRisk ||
          formData.likelihoodOfRisk,
        impactValue:
          formData.riskEntries?.[0]?.impactValue || formData.impactValue,
        riskValue: formData.riskEntries?.[0]?.riskValue || formData.riskValue,
        mitigation:
          formData.riskEntries?.[0]?.mitigation || formData.mitigation,
        risks: risksArray,
        approvalLevel: approvalLevelId,
      };

      const result = await createChangeRequest(payload);

      if (result.success) {
        toast.success("Change request created successfully!");
        router.push("/dashboard/changeRequest");
        return;
      }

      setSubmitError(result.message || "Failed to create change request");
    } catch (error: any) {
      setSubmitError(
        error.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-[var(--pt-bg)]">
      <aside className="hidden w-80 shrink-0 border-r border-[var(--pt-border)] bg-[var(--pt-surface)] p-8 md:block">
        <div className="relative flex h-full max-h-[280px] flex-col justify-between">
          <div className="absolute -z-0 left-[13px] top-2 bottom-2 w-0.5 bg-[var(--pt-border)]" />

          {steps.map((step, idx) => {
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;

            return (
              <div
                key={step.id}
                className="group relative z-10 flex items-center gap-4"
              >
                {idx < steps.length - 1 && (
                  <div
                    className={`absolute -z-10 left-[13px] top-7 h-10 w-0.5 transition-colors duration-200 ${
                      currentStep > step.id
                        ? "bg-[var(--pt-accent)]"
                        : "bg-[var(--pt-border)]"
                    }`}
                  />
                )}
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-all ${
                    isCompleted
                      ? "border-[var(--pt-accent)] bg-[var(--pt-accent)] text-white"
                      : isActive
                        ? "border-[var(--pt-accent)] bg-[var(--pt-accent-soft)] text-[var(--pt-accent)] ring-4 ring-[var(--pt-accent-soft)]"
                        : "border-[var(--pt-border)] bg-[var(--pt-surface)] text-[var(--pt-muted)]"
                  }`}
                >
                  {isCompleted ? <Check size={12} strokeWidth={3} /> : step.id}
                </div>
                <span
                  className={`text-sm font-semibold tracking-tight transition-colors ${
                    isActive
                      ? "font-bold text-[var(--pt-accent)]"
                      : "text-[var(--pt-muted)]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </aside>

      <main className="mx-auto flex min-w-0 max-w-4xl flex-1 flex-col justify-between bg-[var(--pt-surface)] p-6 md:p-12">
        <div className="w-full bg-[var(--pt-surface)]">
          {submitError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
              {submitError}
            </div>
          )}
          {currentStep === 1 && (
            <RequestInfoSection
              data={formData}
              updateFields={updateFormData}
              errors={validationErrors}
            />
          )}
          {currentStep === 2 && (
            <RiskMitigationSection
              data={formData}
              updateFields={updateFormData}
              errors={validationErrors}
            />
          )}
          {currentStep === 3 && (
            <ApproversSection
              data={formData}
              updateFields={updateFormData}
              errors={validationErrors}
            />
          )}
          {currentStep === 4 && (
            <ReviewConfirmSection
              formData={formData}
              onEditStep={(s) => setCurrentStep(s)}
            />
          )}
        </div>

        <footer className="mt-12 flex items-center justify-end gap-3 border-t border-[var(--pt-border)] bg-[var(--pt-surface)] pt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1 || isSubmitting}
            className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-5 py-2.5 text-sm font-bold text-[var(--pt-text)] transition-all hover:bg-[var(--pt-surface-hover)] disabled:opacity-40"
          >
            Previous
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="rounded-xl bg-[var(--pt-text)] px-6 py-2.5 text-sm font-bold text-[var(--pt-bg)] shadow-sm transition-opacity hover:opacity-90"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-[var(--pt-accent)] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              )}
              Submit Form
            </button>
          )}
        </footer>
      </main>
    </div>
  );
}
