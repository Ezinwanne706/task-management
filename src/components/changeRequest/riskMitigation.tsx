"use client";

import React from "react";
import { FileText, Flag, Plus, ChevronDown } from "lucide-react";

interface StepProps {
  data: any;
  updateFields: (fields: any) => void;
}

export default function RiskMitigationSection({ data, updateFields }: StepProps) {
  // Uniform styling across all select inputs (clean gray borders and icons)
  const dropdownStyle = "w-full p-2.5 pl-8 pr-8 bg-white border border-gray-200 rounded-xl text-xs font-bold outline-none flex items-center justify-between appearance-none cursor-pointer focus:border-gray-400 transition-colors";

  // Priority color system applied strictly to text labels and matching flags
  const getPriorityColor = (value: string) => {
    switch (value?.toUpperCase()) {
      case "HIGH":
        return "text-red-600";
      case "MEDIUM":
        return "text-amber-500";
      case "LOW":
      default:
        return "text-green-700";
    }
  };

  const getFlagHexColor = (value: string) => {
    switch (value?.toUpperCase()) {
      case "HIGH":
        return "#DC2626"; // red-600
      case "MEDIUM":
        return "#F59E0B"; // amber-500
      case "LOW":
      default:
        return "#15803D"; // green-700
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex items-start gap-3 mb-6">
        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100 text-gray-400">
          <FileText size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Risk & Mitigation</h2>
          <p className="text-xs text-gray-500 mt-0.5">Fill in the basic details that describe the project change. You can always update later</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">Potential Risk</label>
        <input
          type="text"
          placeholder="e.g. Marketing Website Version 2"
          className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
          value={data.potentialRisk}
          onChange={(e) => updateFields({ potentialRisk: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">Impact</label>
        <input
          type="text"
          placeholder="e.g. Marketing Website Version 2"
          className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
          value={data.impact}
          onChange={(e) => updateFields({ impact: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Likelihood of Risk", key: "likelihoodOfRisk" },
          { label: "Impact Value", key: "impactValue" },
          { label: "Risk Value", key: "riskValue", disabled: true },
        ].map((item) => {
          const currentValue = data[item.key] || "LOW";
          const flagColor = getFlagHexColor(currentValue);
          const textColorClass = getPriorityColor(currentValue);
          
          return (
            <div key={item.key} className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">{item.label}</label>
              <div className="relative flex items-center">
                {/* Priority Flag matches color */}
                <span className="absolute left-2.5 z-10 pointer-events-none">
                  <Flag size={14} fill={flagColor} color={flagColor} />
                </span>
                
                <select
                  disabled={item.disabled}
                  className={`${dropdownStyle} ${textColorClass} ${item.disabled ? "bg-gray-50 text-gray-400 cursor-not-allowed opacity-60 border-gray-100" : ""}`}
                  value={currentValue}
                  onChange={(e) => updateFields({ [item.key]: e.target.value })}
                >
                  <option value="LOW" className="text-green-700 font-bold">Low</option>
                  <option value="MEDIUM" className="text-amber-500 font-bold">Medium</option>
                  <option value="HIGH" className="text-red-600 font-bold">High</option>
                </select>

                {/* Neutral gray Chevron Down */}
                <span className="absolute right-2.5 z-10 pointer-events-none text-gray-400">
                  <ChevronDown size={14} strokeWidth={2} />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">Mitigation</label>
        <textarea
          placeholder="Add a note..."
          maxLength={400}
          rows={3}
          className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 resize-none"
          value={data.mitigationNotes}
          onChange={(e) => updateFields({ mitigationNotes: e.target.value })}
        />
      </div>

      <div className="flex justify-end">
        <button type="button" className="inline-flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors">
          <Plus size={14} /> Add Another Risk
        </button>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">Change Category</label>
        <div className="relative flex items-center">
          {/* Category Flag matches color */}
          <span className="absolute left-2.5 z-10 pointer-events-none">
            <Flag 
              size={14} 
              fill={getFlagHexColor(data.changeCategory || "LOW")} 
              color={getFlagHexColor(data.changeCategory || "LOW")} 
            />
          </span>

          <select
            className={`w-full p-3 pl-8 pr-8 bg-white border border-gray-200 rounded-xl text-sm font-bold outline-none appearance-none cursor-pointer focus:border-gray-400 transition-colors ${getPriorityColor(data.changeCategory || "LOW")}`}
            value={data.changeCategory}
            onChange={(e) => updateFields({ changeCategory: e.target.value })}
          >
            <option value="LOW" className="text-green-700">Low</option>
            <option value="MEDIUM" className="text-amber-500">Medium</option>
            <option value="HIGH" className="text-red-600">High</option>
          </select>

          {/* Neutral gray Chevron Down */}
          <span className="absolute right-3 z-10 pointer-events-none text-gray-400">
            <ChevronDown size={14} strokeWidth={2} />
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">Benefits of Change</label>
        <textarea
          placeholder="Add a note..."
          rows={3}
          className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 resize-none"
          value={data.riskBenefitsNotes}
          onChange={(e) => updateFields({ riskBenefitsNotes: e.target.value })}
        />
      </div>
    </div>
  );
}