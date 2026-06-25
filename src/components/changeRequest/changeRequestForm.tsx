"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import RequestInfoSection from "./requestInfo";
import RiskMitigationSection from "./riskMitigation";
import ApproversSection from "./approvers";

// Simple confirmation sub-component for step 4
function ReviewConfirmSection({ formData, onEditStep }: { formData: any; onEditStep: (step: number) => void }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Review summary header component adjusted to neutral gray text/border */}
      <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Review Summary</h3>
        <p className="text-xs text-gray-500 mt-0.5">Please review all data points before executing submission.</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
          <h4 className="text-sm font-bold text-gray-800">1. Request Information</h4>
          <button onClick={() => onEditStep(1)} className="text-xs font-bold text-black hover:underline">Edit</button>
        </div>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div><span className="text-gray-400 block mb-1 uppercase font-semibold">Project Name</span><p className="text-gray-800 font-medium">{formData.projectName || "—"}</p></div>
          <div><span className="text-gray-400 block mb-1 uppercase font-semibold">Type of Change</span><p className="text-gray-800 font-medium">{formData.typeOfChange || "—"}</p></div>
          <div className="col-span-2"><span className="text-gray-400 block mb-1 uppercase font-semibold">Present Situation Description</span><p className="text-gray-800 bg-gray-50 p-2 rounded-lg whitespace-pre-wrap">{formData.presentSituation || "—"}</p></div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
          <h4 className="text-sm font-bold text-gray-800">2. Risk & Mitigation</h4>
          <button onClick={() => onEditStep(2)} className="text-xs font-bold text-black hover:underline">Edit</button>
        </div>
        <div className="grid grid-cols-3 gap-4 text-xs">
          <div className="col-span-3"><span className="text-gray-400 block mb-1 uppercase font-semibold">Potential Risk</span><p className="text-gray-800 font-medium">{formData.potentialRisk || "—"}</p></div>
          <div><span className="text-gray-400 block mb-1 uppercase font-semibold">Likelihood</span><p className="text-gray-800 font-bold text-green-700 uppercase">{formData.likelihoodOfRisk || "LOW"}</p></div>
          <div><span className="text-gray-400 block mb-1 uppercase font-semibold">Impact Value</span><p className="text-gray-800 font-bold text-green-700 uppercase">{formData.impactValue || "LOW"}</p></div>
          <div><span className="text-gray-400 block mb-1 uppercase font-semibold">Risk Value</span><p className="text-gray-800 font-bold text-green-700 uppercase">{formData.riskValue || "LOW"}</p></div>
        </div>
      </div>

      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4 shadow-sm">
        <div className="flex justify-between items-center border-b border-gray-50 pb-2">
          <h4 className="text-sm font-bold text-gray-800">3. Selected Approver(s)</h4>
          <button onClick={() => onEditStep(3)} className="text-xs font-bold text-black hover:underline">Edit</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.approverIds?.length > 0 ? (
            formData.approverIds.map((app: any) => (
              <span key={app.id} className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 text-gray-700 rounded-full border text-xs font-medium">
                {app.name} <span className="text-[10px] text-gray-400">({app.department})</span>
              </span>
            ))
          ) : (
            <p className="text-xs text-gray-400 italic">No approvers specified.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChangeRequestForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    projectName: "",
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
    mitigationNotes: "",
    changeCategory: "LOW",
    riskBenefitsNotes: "",
    approverIds: [] as any[],
  });

  const steps = [
    { id: 1, label: "Request Information" },
    { id: 2, label: "Risk & Mitigation" },
    { id: 3, label: "Approval" },
    { id: 4, label: "Review & Confirm" },
  ];

  const updateFormData = (fields: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  const handleNext = () => {
    if (currentStep < 4) setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      console.log("Submitting form:", formData);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex w-full">
      {/* Dynamic Progress Sidebar with Tracking Lines and Unified Background */}
      <aside className="w-80 shrink-0 border-r border-gray-100 bg-white p-8 hidden md:block">
        <div className="relative flex flex-col justify-between h-full max-h-[280px]">
          {/* Tracking Line Base */}
          <div className="absolute left-[13px] top-2 bottom-2 w-0.5 bg-gray-100 -z-0" />

          {steps.map((step, idx) => {
            const isCompleted = currentStep > step.id;
            const isActive = currentStep === step.id;

            return (
              <div key={step.id} className="relative flex items-center gap-4 group z-10">
                {/* Visual Connector Overlay Node */}
                {idx < steps.length - 1 && (
                  <div 
                    className={`absolute left-[13px] top-7 h-10 w-0.5 transition-colors duration-200 -z-10 ${
                      currentStep > step.id ? "bg-blue-600" : "bg-gray-100"
                    }`}
                  />
                )}

                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all border ${
                  isCompleted ? "bg-blue-600 text-white border-blue-600" :
                  isActive ? "bg-blue-50 text-blue-600 border-blue-600 ring-4 ring-blue-50" :
                  "bg-white text-gray-400 border-gray-200"
                }`}>
                  {isCompleted ? <Check size={12} strokeWidth={3} /> : step.id}
                </div>
                <span className={`text-sm font-semibold tracking-tight transition-colors ${
                  isActive ? "text-blue-600 font-bold" : "text-gray-500"
                }`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Panel Controller Container Layer */}
      <main className="flex-1 flex flex-col min-w-0 max-w-4xl mx-auto p-6 md:p-12 justify-between bg-white">
        <div className="w-full bg-white">
          {currentStep === 1 && <RequestInfoSection data={formData} updateFields={updateFormData} />}
          {currentStep === 2 && <RiskMitigationSection data={formData} updateFields={updateFormData} />}
          {currentStep === 3 && <ApproversSection data={formData} updateFields={updateFormData} />}
          {currentStep === 4 && <ReviewConfirmSection formData={formData} onEditStep={(s) => setCurrentStep(s)} />}
        </div>

        {/* Global Action Steering Footer Panel Strip */}
        <footer className="flex justify-end gap-3 items-center border-t border-gray-100 pt-6 mt-12 bg-white">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 1 || isSubmitting}
            className="px-5 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-40"
          >
            Cancel
          </button>

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 text-sm font-bold text-white bg-[#1D2939] hover:bg-black rounded-xl transition-colors shadow-sm"
            >
              Proceed
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-sm disabled:bg-blue-400 flex items-center gap-2"
            >
              {isSubmitting && <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              Submit Form
            </button>
          )}
        </footer>
      </main>
    </div>
  );
}