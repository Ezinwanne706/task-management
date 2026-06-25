"use client";

import React, { useState } from "react";
import { X, Calendar } from "lucide-react";

interface ChangeRequestUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: (data: any) => void;
}

export default function ChangeRequestUpdateModal({
  isOpen,
  onClose,
  onSubmitSuccess,
}: ChangeRequestUpdateModalProps) {
  // Form Field States
  const [projectName, setProjectName] = useState("");
  const [workAllocation, setWorkAllocation] = useState("");
  const [controlsRequired, setControlsRequired] = useState("");
  const [responsibility, setResponsibility] = useState("");
  const [dateCompleted, setDateCompleted] = useState("");
  const [challenges, setChallenges] = useState("");
  const [effectiveness, setEffectiveness] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Mock network request delay
    setTimeout(() => {
      setIsSubmitting(false);
      if (onSubmitSuccess) {
        onSubmitSuccess({
          projectName,
          workAllocation,
          controlsRequired,
          responsibility,
          dateCompleted,
          challenges,
          effectiveness,
        });
      }
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Click outside backdrop hook */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Surface Box */}
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-gray-100 overflow-hidden relative z-10 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        
        {/* Header Informational Banner Panel */}
        <div className="p-6 bg-gray-50/70 border-b border-gray-100 flex items-start gap-3.5 pr-14 relative">
          <div className="p-2.5 bg-white rounded-xl shadow-xs border border-gray-100 text-gray-500 shrink-0">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 tracking-tight">Change Request Update</h2>
            <p className="text-xs text-gray-500 mt-0.5 font-medium leading-relaxed">
              Fill in the details that describe the process of the change(s) implemented.
            </p>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 p-1.5 text-gray-400 hover:text-gray-700 bg-white hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors shadow-2xs"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Form Body Context Fields */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs text-gray-700 font-medium">
          
          {/* 1. Project Name Dropdown Trigger Selection */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Project Name</label>
            <div className="relative">
              <select
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 appearance-none transition-all shadow-2xs"
              >
                <option value="" disabled hidden>e.g. Marketing Website Version 2</option>
                <option value="marketing-v2">Marketing Website Version 2</option>
                <option value="core-api-upgrade">Core API Infrastructure Upgrade</option>
                <option value="crm-sync">CRM Database Dynamic Sync Pipeline</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {projectName ? "1/100" : "0/100"}
            </div>
          </div>

          {/* 2. Work Allocation Area Textbox Block */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Work Allocation & Training Required</label>
            <textarea
              value={workAllocation}
              onChange={(e) => setWorkAllocation(e.target.value)}
              placeholder="Who is allocated to apply changes and which training is required..."
              maxLength={400}
              className="w-full min-h-[86px] px-3.5 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 placeholder-gray-400 resize-y transition-all shadow-2xs"
            />
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {workAllocation.length}/400
            </div>
          </div>

          {/* 3. Controls Required System Implementation Details */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Controls Required During Execution</label>
            <textarea
              value={controlsRequired}
              onChange={(e) => setControlsRequired(e.target.value)}
              placeholder="Add a note..."
              maxLength={400}
              className="w-full min-h-[86px] px-3.5 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 placeholder-gray-400 resize-y transition-all shadow-2xs"
            />
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {controlsRequired.length}/400
            </div>
          </div>

          {/* 4. Responsibility Mapping Panel Textbox Segment */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Responsibility</label>
            <textarea
              value={responsibility}
              onChange={(e) => setResponsibility(e.target.value)}
              placeholder="For communication of change, disposal of obsolete documents, process, suppliers and updating of documents, etc..."
              maxLength={400}
              className="w-full min-h-[86px] px-3.5 py-2.5 border-2 border-blue-500 rounded-xl outline-none font-medium text-gray-800 placeholder-gray-400 resize-y shadow-2xs bg-white"
            />
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {responsibility.length}/400
            </div>
          </div>

          {/* 5. Date Completed Input Module Layout */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Date Completed</label>
            <div className="relative">
              <input
                type="date"
                value={dateCompleted}
                onChange={(e) => setDateCompleted(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 transition-all shadow-2xs dynamic-date-input"
              />
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400 bg-white pl-2">
                <Calendar size={16} />
              </div>
            </div>
          </div>

          {/* 6. Challenges & Lessons Learnt Core Text Block */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Challenges & Lessons Learnt</label>
            <textarea
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              placeholder="Add a note..."
              maxLength={400}
              className="w-full min-h-[86px] px-3.5 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 placeholder-gray-400 resize-y transition-all shadow-2xs"
            />
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {challenges.length}/400
            </div>
          </div>

          {/* 7. Effectiveness validation tracking container metrics */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Effectiveness of Change</label>
            <textarea
              value={effectiveness}
              onChange={(e) => setEffectiveness(e.target.value)}
              placeholder="Add a note..."
              maxLength={400}
              className="w-full min-h-[86px] px-3.5 py-2.5 border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 placeholder-gray-400 resize-y transition-all shadow-2xs"
            />
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {effectiveness.length}/400
            </div>
          </div>

          {/* Action Execution Footer Button Controls Panel Grid */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-5 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 bg-white hover:bg-gray-50 transition-colors shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-[#1C1F26] hover:bg-gray-800 disabled:bg-gray-400 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5"
            >
              {isSubmitting ? (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : null}
              Submit →
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}