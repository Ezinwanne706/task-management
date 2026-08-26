"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Loader2 } from "lucide-react";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";

interface ProjectOption {
  id: string;
  name: string;
}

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
  const [projectId, setProjectId] = useState("");
  const [workAllocation, setWorkAllocation] = useState("");
  const [controlsRequired, setControlsRequired] = useState("");
  const [responsibility, setResponsibility] = useState("");
  const [dateCompleted, setDateCompleted] = useState("");
  const [challenges, setChallenges] = useState("");
  const [effectiveness, setEffectiveness] = useState("");

  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load real projects when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const loadProjects = async () => {
      setLoadingProjects(true);
      try {
        const token = Cookies.get("accessToken");
        const organizationId = Cookies.get("organizationId");
        const BASE_URL =
          process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
          "https://protrack-reporting.staging.redpay.africa";

        const params = new URLSearchParams({
          currentPage: "1",
          pageSize: "100",
        });
        if (organizationId) {
          params.append("organizationId", organizationId);
        }

        const res = await fetch(
          `${BASE_URL}/api/v1/projects?${params.toString()}`,
          {
            method: "GET",
            headers: {
              accept: "*/*",
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            cache: "no-store",
          },
        );

        if (!res.ok) {
          throw new Error("Failed to load projects");
        }

        const json = await res.json();
        const list =
          json?.data?.projects ||
          json?.data?.items ||
          json?.data ||
          [];

        const mapped: ProjectOption[] = (Array.isArray(list) ? list : []).map(
          (p: any) => ({
            id: p.id || p.projectId || "",
            name: p.title || p.name || p.projectName || p.id || "Untitled project",
          }),
        );

        setProjects(mapped.filter((p) => p.id));
      } catch (err) {
        console.error("Failed to load projects:", err);
        toast.error("Could not load projects. Please try again.");
        setProjects([]);
      } finally {
        setLoadingProjects(false);
      }
    };

    loadProjects();
  }, [isOpen]);

  // Reset form when closed
  useEffect(() => {
    if (!isOpen) {
      setProjectId("");
      setWorkAllocation("");
      setControlsRequired("");
      setResponsibility("");
      setDateCompleted("");
      setChallenges("");
      setEffectiveness("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedProjectName =
    projects.find((p) => p.id === projectId)?.name || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectId) {
      toast.error("Please select a project");
      return;
    }

    setIsSubmitting(true);

    // TODO: replace with real API action when backend endpoint is ready
    setTimeout(() => {
      setIsSubmitting(false);
      if (onSubmitSuccess) {
        onSubmitSuccess({
          projectId,
          projectName: selectedProjectName,
          workAllocation,
          controlsRequired,
          responsibility,
          dateCompleted,
          challenges,
          effectiveness,
        });
      }
      toast.success("Change request update submitted");
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-gray-100 overflow-hidden relative z-10 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 bg-gray-50/70 border-b border-gray-100 flex items-start gap-3.5 pr-14 relative">
          <div className="p-2.5 bg-white rounded-xl shadow-xs border border-gray-100 text-gray-500 shrink-0">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 tracking-tight">
              Add Request Feedback
            </h2>
            <p className="text-xs text-gray-500 mt-0.5 font-medium leading-relaxed">
              Fill in the details that describe the process of the feedback implemented.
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

        <form
          onSubmit={handleSubmit}
          className="p-6 overflow-y-auto space-y-5 text-xs text-gray-700 font-medium"
        >
          {/* 1. Project Name — real projects */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">Project Name</label>
            <div className="relative">
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
                disabled={loadingProjects}
                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-gray-400 font-medium text-gray-800 appearance-none transition-all shadow-2xs disabled:opacity-60"
              >
                <option value="" disabled hidden>
                  {loadingProjects
                    ? "Loading projects..."
                    : "Select a project"}
                </option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400">
                {loadingProjects ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                )}
              </div>
            </div>
            <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide">
              {projectId ? "1/100" : "0/100"}
            </div>
          </div>

          {/* 2. Work Allocation */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Work Allocation & Training Required
            </label>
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

          {/* 3. Controls Required */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Controls Required During Execution
            </label>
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

          {/* 4. Responsibility */}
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

          {/* 5. Date Completed */}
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

          {/* 6. Challenges */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Challenges & Lessons Learnt
            </label>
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

          {/* 7. Effectiveness */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Effectiveness of Change
            </label>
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

          {/* Footer */}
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
              disabled={isSubmitting || loadingProjects}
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