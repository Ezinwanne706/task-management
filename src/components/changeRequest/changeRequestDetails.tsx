"use client";

import React from "react";
import { X, Clipboard } from "lucide-react";

interface ChangeRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requestData: {
    id: string;
    projectName: string;
    typeOfChange: string;
    presentSituation: string;
    justification: string;
    informationAsset: string;
    newChangesRequigray: string;
    benefitsOfChange: string;
    potentialRisk: string;
    impact: string;
    likelihoodOfRisk: string | number;
    impactValue: string | number;
    riskValue: string | number;
    mitigationNotes: string;
    changeCategory: string;
    riskBenefitsNotes: string;
    selectedLevelIds?: string[];
    dateCreated: string;
  } | null;
}

export default function ChangeRequestDetailsModal({
  isOpen,
  onClose,
  requestData,
}: ChangeRequestDetailsModalProps) {
  if (!isOpen || !requestData) return null;

  // Exact table layout mapping from image_72f342.png
  const mockRiskRows = [
    {
      sn: 1,
      issue: "Database migration failure or data inconsistency during rollout",
      likelihood: 2,
      impactArise: "Service downtime, wrong reporting output, or transaction record mismatch",
      impactScore: 3,
      riskValue: 6,
      category: "Medium",
      controls: "Run migration in staging first, take full DB backup, execute migration scripts with validation checks and rollback plan"
    },
    {
      sn: 2,
      issue: "Integration/API failure across deployed services (Redtech POS / UBA POS / Disbursement PG)",
      likelihood: 2,
      impactArise: "Transaction failures, incomplete processing, service disruption",
      impactScore: 3,
      riskValue: 6,
      category: "Medium",
      controls: "Perform end-to-end integration testing, enable retries, configure alerting/monitoring, and maintain fallback routing to stable channel"
    },
    {
      sn: 3,
      issue: "Reporting dashboards showing inaccurate analytics (wrong data mapping/latency)",
      likelihood: 2,
      impactArise: "Misleading decision-making, monitoring gaps, stakeholder distrust",
      impactScore: 2,
      riskValue: 4,
      category: "Medium",
      controls: "Validate reporting schema, reconcile sample transactions, implement logging + audit trails, and monitor dashboard performance post-go-live"
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="bg-gray-100 rounded-xl w-full max-w-5xl shadow-2xl border border-gray-200 overflow-hidden relative z-10 flex flex-col max-h-[95vh] animate-in zoom-in-95 duration-200">
        
        {/* Modal Header Panel */}
        <div className="p-4 bg-white border-b border-gray-200 flex items-center justify-between pr-14 relative shrink-0">
          <div className="flex items-center gap-2.5 text-gray-900">
            <Clipboard size={18} className="text-gray-600" />
            <h2 className="text-sm font-bold tracking-tight">
              Change Request Document — {requestData.projectName} ({requestData.id})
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

        {/* Form Container (Scrollable) */}
        <div className="p-6 overflow-y-auto space-y-5 bg-white text-xs text-gray-800 font-medium">
          
          {/* 1. Originator Block */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Name of person originating request:
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white min-h-[38px] text-gray-900 font-semibold">
              Chinedu O. — {requestData.dateCreated || "22/01/2026"}
            </div>
          </div>

          {/* 2. Type of Change */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Type of Change (Document, process, product, supplier, Infrastructure etc)
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-700 font-medium">
              {requestData.typeOfChange || "Database Schema Migration & API Optimization"}
            </div>
          </div>

          {/* 3. Description of Present Situation */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Description of the present situation that require change.
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-700 whitespace-pre-wrap font-medium">
              {requestData.presentSituation || "The current project tracking architecture uses a monolithic row database sync that causes heavy latency overhead (~4.2s response time) under high multi-tenant loads."}
            </div>
          </div>

          {/* 4. Justification of Change */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Justification of the change
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-700 whitespace-pre-wrap font-medium">
              {requestData.justification || "Migrating to a decoupled Redis caching layer alongside sub-table partitions will drop database fetch queries down to sub-millisecond ranges."}
            </div>
          </div>

          {/* 5. System / Information Asset Target */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              System or information asset (identify all software, information, process, database entities and hardware that might require amendment) to be changed (target)
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-700 font-medium">
              <p className="font-semibold text-gray-900 mb-1">{requestData.informationAsset || "Production Database / user_sessions clusters"}</p>
              <ul className="list-disc pl-4 text-gray-500 space-y-0.5 text-[11px]">
                <li>Information Assets: Transaction records, reporting logs, analytics datasets, audit trails.</li>
              </ul>
            </div>
          </div>

          {/* 6. Details of New Changes Requigray */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Details of New Change(s) Requigray
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-700 whitespace-pre-wrap font-medium">
              {requestData.newChangesRequigray || "Implement PostgreSQL table indexing on high-frequency reference columns, build secondary query adapters, and roll out cache invalidation workers."}
            </div>
          </div>

          {/* 7. Business Case / Benefits */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Business Case/ Benefits of change
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-700 whitespace-pre-wrap font-medium">
              {requestData.benefitsOfChange || "Reduces core API query latency by roughly 75%, stabilizes UI dashboard states, and eliminates pipeline execution drops."}
            </div>
          </div>

          {/* 8. Potential Risk Table (Exact Structure from Image) */}
          <div className="space-y-2 pt-2">
            <h3 className="text-center text-sm font-bold text-gray-900">Potential Risk of Implementing Change</h3>
            
            <div className="border border-gray-300 overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="bg-gray-600 text-white text-[10px] font-bold uppercase border border-gray-600">
                    <th className="py-2 px-2 border border-gray-300 text-center w-[4%]">S/N</th>
                    <th className="py-2 px-3 border border-gray-300 w-[22%]">Potential Issues that may arise from change</th>
                    <th className="py-2 px-2 border border-gray-300 text-center w-[10%]">Likelihood (1-Low, 2-Medium, 3-High)</th>
                    <th className="py-2 px-3 border border-gray-300 w-[22%]">Impact if issues arise</th>
                    <th className="py-2 px-2 border border-gray-300 text-center w-[10%]">Impact (1-Low, 2-Medium, 3-High)</th>
                    <th className="py-2 px-2 border border-gray-300 text-center w-[10%]">Risk Value (RV = Likelihood * Impact)</th>
                    <th className="py-2 px-2 border border-gray-300 text-center w-[8%]">Risk Category</th>
                    <th className="py-2 px-3 border border-gray-300 w-[24%]">Control(s) to manage risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300 text-[11px] text-gray-800 font-medium">
                  {mockRiskRows.map((row) => (
                    <tr key={row.sn} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-2 border border-gray-300 text-center font-bold">{row.sn}</td>
                      <td className="p-2.5 border border-gray-300 leading-tight">{row.issue}</td>
                      <td className="p-2 border border-gray-300 text-center font-bold">{row.likelihood}</td>
                      <td className="p-2.5 border border-gray-300 leading-tight text-gray-600">{row.impactArise}</td>
                      <td className="p-2 border border-gray-300 text-center font-bold">{row.impactScore}</td>
                      <td className="p-2 border border-gray-300 text-center font-bold">{row.riskValue}</td>
                      <td className="p-2 border border-gray-300 text-center">{row.category}</td>
                      <td className="p-2.5 border border-gray-300 text-gray-500 leading-tight">{row.controls}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 9. Category of Change */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              What is the category of the change (Low, Medium, High)
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-900 font-bold">
              {requestData.changeCategory || "Medium"}
            </div>
          </div>

          {/* 10. Fallback Procedures */}
          <div className="space-y-0">
            <div className="bg-gray-600 text-white px-3 py-1.5 font-bold border border-gray-600">
              Fallback procedures
            </div>
            <div className="border border-t-0 border-gray-300 p-3 bg-white text-gray-600 font-medium whitespace-pre-wrap">
              {requestData.mitigationNotes || "Rollback data changes using pgrayefined schema reversion migration tracking configurations safely.\n• Disable affected modules temporarily while applying fixes."}
            </div>
          </div>

        </div>

        {/* Footer actions block */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-bold text-gray-600 bg-white hover:bg-gray-50 shadow-xs transition-colors"
          >
            Close Document View
          </button>
        </div>

      </div>
    </div>
  );
}