// src/components/changeRequest/changeRequestForm.tsx
"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import RequestInfoSection from "./requestInfo";
import RiskMitigationSection from "./riskMitigation";
import ApproversSection from "./approvers";
import {
  createChangeRequest,
  CreateChangeRequestPayload,
} from "@/actions/change-request/postChangeRequest";
import { toast } from "react-hot-toast";

function ReviewConfirmSection({
  formData,
  onEditStep,
}: {
  readonly formData: any;
  readonly onEditStep: (step: number) => void;
}) {
  return (
    <div className="space-y-6 duration-200 animate-in fade-in">
      <div className="p-4 mb-4 border border-gray-100 bg-gray-50 rounded-xl">
        <h3 className="text-sm font-semibold text-gray-900">Review Summary</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Please review all data points before executing submission.
        </p>
      </div>

      <div className="p-5 space-y-4 bg-white border border-gray-100 shadow-sm rounded-xl">
        <div className="flex items-center justify-between pb-2 border-b border-gray-50">
          <h4 className="text-sm font-bold text-gray-800">
            1. Request Information
          </h4>
          <button
            onClick={() => onEditStep(1)}
            className="text-xs font-bold text-black hover:underline"
          >
            Edit
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="block mb-1 font-semibold text-gray-400 uppercase">
              Project Name
            </span>
            <p className="font-medium text-gray-800">
              {formData.projectName || "—"}
            </p>
          </div>
          <div>
            <span className="block mb-1 font-semibold text-gray-400 uppercase">
              Type of Change
            </span>
            <p className="font-medium text-gray-800">
              {formData.typeOfChange || "—"}
            </p>
          </div>
          <div className="col-span-2">
            <span className="block mb-1 font-semibold text-gray-400 uppercase">
              Present Situation Description
            </span>
            <p className="p-2 text-gray-800 whitespace-pre-wrap rounded-lg bg-gray-50">
              {formData.presentSituation || "—"}
            </p>
          </div>
          <div className="col-span-2">
            <span className="block mb-1 font-semibold text-gray-400 uppercase">
              Justification
            </span>
            <p className="p-2 text-gray-800 whitespace-pre-wrap rounded-lg bg-gray-50">
              {formData.justification || "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-4 bg-white border border-gray-100 shadow-sm rounded-xl">
        <div className="flex items-center justify-between pb-2 border-b border-gray-50">
          <h4 className="text-sm font-bold text-gray-800">
            2. Risk & Mitigation
          </h4>
          <button
            onClick={() => onEditStep(2)}
            className="text-xs font-bold text-black hover:underline"
          >
            Edit
          </button>
        </div>

        {/* Display multiple risks in review section */}
        {formData.riskEntries && formData.riskEntries.length > 0 ? (
          <div className="space-y-4">
            {formData.riskEntries.map((risk: any, index: number) => (
              <div
                key={risk.id || index}
                className="p-3 border border-gray-100 rounded-lg bg-gray-50/50"
              >
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="col-span-2">
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Potential Risk #{index + 1}
                    </span>
                    <p className="font-medium text-gray-800">
                      {risk.potentialRisk || "—"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Impact
                    </span>
                    <p className="font-medium text-gray-800">
                      {risk.impact || "—"}
                    </p>
                  </div>
                  <div>
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Likelihood
                    </span>
                    <p className="font-bold text-gray-800 text-green-700 uppercase">
                      {risk.likelihoodOfRisk || "LOW"}
                    </p>
                  </div>
                  <div>
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Impact Value
                    </span>
                    <p className="font-bold text-gray-800 text-green-700 uppercase">
                      {risk.impactValue || "LOW"}
                    </p>
                  </div>
                  <div>
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Risk Value
                    </span>
                    <p className="font-bold text-gray-800 text-green-700 uppercase">
                      {risk.riskValue || "LOW"}
                    </p>
                  </div>
                  <div>
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Change Category
                    </span>
                    <p className="font-bold text-gray-800 uppercase">
                      {formData.changeCategory || "LOW"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className="block mb-1 font-semibold text-gray-400 uppercase">
                      Mitigation
                    </span>
                    <p className="p-2 text-gray-800 rounded-lg bg-gray-50">
                      {risk.mitigation || "—"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Fallback to single risk if no riskEntries
          <div className="grid grid-cols-3 gap-4 text-xs">
            <div className="col-span-3">
              <span className="block mb-1 font-semibold text-gray-400 uppercase">
                Potential Risk
              </span>
              <p className="font-medium text-gray-800">
                {formData.potentialRisk || "—"}
              </p>
            </div>
            <div className="col-span-3">
              <span className="block mb-1 font-semibold text-gray-400 uppercase">
                Impact
              </span>
              <p className="font-medium text-gray-800">
                {formData.impact || "—"}
              </p>
            </div>
            <div>
              <span className="block mb-1 font-semibold text-gray-400 uppercase">
                Likelihood
              </span>
              <p className="font-bold text-gray-800 text-green-700 uppercase">
                {formData.likelihoodOfRisk || "LOW"}
              </p>
            </div>
            <div>
              <span className="block mb-1 font-semibold text-gray-400 uppercase">
                Impact Value
              </span>
              <p className="font-bold text-gray-800 text-green-700 uppercase">
                {formData.impactValue || "LOW"}
              </p>
            </div>
            <div>
              <span className="block mb-1 font-semibold text-gray-400 uppercase">
                Risk Value
              </span>
              <p className="font-bold text-gray-800 text-green-700 uppercase">
                {formData.riskValue || "LOW"}
              </p>
            </div>
            <div className="col-span-3">
              <span className="block mb-1 font-semibold text-gray-400 uppercase">
                Mitigation
              </span>
              <p className="p-2 text-gray-800 rounded-lg bg-gray-50">
                {formData.mitigation || "—"}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="p-5 space-y-4 bg-white border border-gray-100 shadow-sm rounded-xl">
        <div className="flex items-center justify-between pb-2 border-b border-gray-50">
          <h4 className="text-sm font-bold text-gray-800">
            3. Selected Approver(s)
          </h4>
          <button
            onClick={() => onEditStep(3)}
            className="text-xs font-bold text-black hover:underline"
          >
            Edit
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.selectedLevelIds?.length > 0 ? (
            formData.selectedLevelIds.map((id: string, idx: number) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-700 rounded-full border text-xs font-medium"
              >
                Level {id.replace("lvl-", "")}
              </span>
            ))
          ) : (
            <p className="text-xs italic text-gray-400">
              No approvers specified.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChangeRequestForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [formData, setFormData] = useState({
    // Step 1: Request Information
    projectName: "",
    projectId: "",
    typeOfChange: "",
    presentSituation: "",
    justification: "",
    informationAsset: "",
    newChangesRequired: "",
    benefitsOfChange: "",
    // Step 2: Risk & Mitigation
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
    // Step 3: Approvers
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
    // Clear validation error for the updated field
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
      // Check if there are risk entries
      if (formData.riskEntries && formData.riskEntries.length > 0) {
        // Validate each risk entry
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
        // If no riskEntries, validate the current form fields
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
      // Scroll to first error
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
    // Final validation before submission
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      // Validate that a project is selected
      if (!formData.projectId) {
        setSubmitError("Please select a valid project before submitting.");
        setCurrentStep(1);
        setIsSubmitting(false);
        return;
      }

      // Validate that approval levels are selected
      if (
        !formData.selectedLevelIds ||
        formData.selectedLevelIds.length === 0
      ) {
        setSubmitError("Please select at least one approval level.");
        setCurrentStep(3);
        setIsSubmitting(false);
        return;
      }

      // Get the first selected approval level ID
      const approvalLevelId = formData.selectedLevelIds[0];
      console.log("✅ Selected approval level ID:", approvalLevelId);

      // Prepare risks array from riskEntries or fallback to single risk
      let risksArray = [];

      if (formData.riskEntries && formData.riskEntries.length > 0) {
        // Use multiple risk entries
        risksArray = formData.riskEntries.map((risk) => ({
          category: risk.riskValue || "LOW",
          benefitOfChange: risk.mitigation || "Benefits documented",
        }));
      } else {
        // Fallback to single risk
        risksArray = [
          {
            category: formData.changeCategory,
            benefitOfChange:
              formData.riskBenefitsNotes || "Benefits documented",
          },
        ];
      }

      // Map form data to API payload with CORRECT field names
      const payload: CreateChangeRequestPayload = {
        projectId: formData.projectId,
        typeOfChange: formData.typeOfChange,
        descOfPresent: formData.presentSituation,           // ✅ Changed
        justificationOfChange: formData.justification,      // ✅ Changed
        assetToChange: formData.informationAsset,           // ✅ Changed
        newChangesRequired: formData.newChangesRequired,    // ✅ Changed
        benefitsOfChange: formData.benefitsOfChange,        // ✅ Changed
        potentialRisk: formData.riskEntries?.[0]?.potentialRisk || formData.potentialRisk,
        impact: formData.riskEntries?.[0]?.impact || formData.impact,
        likelihoodOfRisk: formData.riskEntries?.[0]?.likelihoodOfRisk ||
          formData.likelihoodOfRisk,
        impactValue: formData.riskEntries?.[0]?.impactValue || formData.impactValue,
        riskValue: formData.riskEntries?.[0]?.riskValue || formData.riskValue,
        mitigation: formData.riskEntries?.[0]?.mitigation || formData.mitigation,
        risks: risksArray,
        approvalLevel: approvalLevelId,
      };

      console.log("🚀 Submitting payload:", JSON.stringify(payload, null, 2));

      const result = await createChangeRequest(payload);

      if (result.success) {
        toast.success("✅ Change request created successfully!");
        setTimeout(() => {
          setCurrentStep(1);
          setFormData({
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
            likelihoodOfRisk: "LOW",
            impactValue: "LOW",
            riskValue: "LOW",
            mitigation: "",
            changeCategory: "LOW",
            riskBenefitsNotes: "",
            riskEntries: [],
            riskErrors: {},
            selectedLevelIds: [],
          });
        }, 2000);
      } else {
        setSubmitError(result.message || "Failed to create change request");
      }
    } catch (error: any) {
      console.error("❌ Submission error:", error);
      setSubmitError(
        error.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-white">
      <aside className="hidden p-8 bg-white border-r border-gray-100 w-80 shrink-0 md:block">
        <div className="relative flex flex-col justify-between h-full max-h-[280px]">
          <div className="absolute left-[13px] top-2 bottom-2 w-0.5 bg-gray-100 -z-0" />

          {steps.map((step, idx) => {
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;

            return (
              <div
                key={step.id}
                className="relative z-10 flex items-center gap-4 group"
              >
                {idx < steps.length - 1 && (
                  <div
                    className={`absolute left-[13px] top-7 h-10 w-0.5 transition-colors duration-200 -z-10 ${currentStep > step.id ? "bg-blue-600" : "bg-gray-100"}`}
                  />
                )}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all border ${isCompleted ? "bg-blue-600 text-white border-blue-600" : isActive ? "bg-blue-50 text-blue-600 border-blue-600 ring-4 ring-blue-50" : "bg-white text-gray-400 border-gray-200"}`}
                >
                  {isCompleted ? <Check size={12} strokeWidth={3} /> : step.id}
                </div>
                <span
                  className={`text-sm font-semibold tracking-tight transition-colors ${isActive ? "text-blue-600 font-bold" : "text-gray-500"}`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </aside>

      <main className="flex flex-col justify-between flex-1 max-w-4xl min-w-0 p-6 mx-auto bg-white md:p-12">
        <div className="w-full bg-white">
          {submitError && (
            <div className="p-3 mb-4 text-sm text-red-600 border border-red-200 bg-red-50 rounded-xl">
              ❌ {submitError}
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

        <footer className="flex items-center justify-end gap-3 pt-6 mt-12 bg-white border-t border-gray-100">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1 || isSubmitting}
            className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-40"
          >
            Previous
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 text-sm font-bold text-white bg-[#1D2939] hover:bg-black rounded-xl transition-colors shadow-sm"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-sm disabled:bg-blue-400 flex items-center gap-2"
            >
              {isSubmitting && (
                <span className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
              )}
              Submit Form
            </button>
          )}
        </footer>
      </main>
    </div>
  );
}