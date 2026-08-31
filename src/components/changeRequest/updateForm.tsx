"use client";

import React, { useState, useEffect, useMemo } from "react";
import { X, Calendar, Loader2 } from "lucide-react";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";
import { getChangeRequests } from "@/actions/change-request/getChangeRequests";
import { submitChangeRequestCompletion } from "@/actions/change-request/submitChangeRequestCompletion";

interface ProjectOption {
  id: string;
  name: string;
}

interface ChangeRequestOption {
  id: string;
  label: string;
  projectId?: string;
}

interface ChangeRequestUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: (data: any) => void;
}

type FormErrors = {
  changeRequestId?: string;
  workAllocation?: string;
  controlsRequired?: string;
  responsibility?: string;
  dateCompleted?: string;
  challenges?: string;
  effectiveness?: string;
};

function isBlank(value: string) {
  return !value || !value.trim();
}

export default function ChangeRequestUpdateModal({
  isOpen,
  onClose,
  onSubmitSuccess,
}: ChangeRequestUpdateModalProps) {
  const [projectId, setProjectId] = useState("");
  const [changeRequestId, setChangeRequestId] = useState("");
  const [workAllocation, setWorkAllocation] = useState("");
  const [controlsRequired, setControlsRequired] = useState("");
  const [responsibility, setResponsibility] = useState("");
  const [dateCompleted, setDateCompleted] = useState("");
  const [challenges, setChallenges] = useState("");
  const [effectiveness, setEffectiveness] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequestOption[]>(
    [],
  );
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingChangeRequests, setLoadingChangeRequests] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        if (organizationId) params.append("organizationId", organizationId);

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

        if (!res.ok) throw new Error("Failed to load projects");

        const json = await res.json();
        const list =
          json?.data?.projects || json?.data?.items || json?.data || [];

        const mapped: ProjectOption[] = (Array.isArray(list) ? list : [])
          .map((p: any) => ({
            id: p.id || p.projectId || "",
            name:
              p.title || p.name || p.projectName || p.id || "Untitled project",
          }))
          .filter((p: ProjectOption) => p.id);

        setProjects(mapped);
      } catch {
        toast.error("Could not load projects. Please try again.");
        setProjects([]);
      } finally {
        setLoadingProjects(false);
      }
    };

    const loadChangeRequests = async () => {
      setLoadingChangeRequests(true);
      try {
        const organizationId = Cookies.get("organizationId");
        const result = await getChangeRequests({
          currentPage: 1,
          pageSize: 100,
          organizationId: organizationId || undefined,
        });

        const items = result?.data?.items || [];
        const mapped: ChangeRequestOption[] = items
          .map((item: any) => {
            const typeLabel = item.typeOfChange || "Change request";
            const projectLabel =
              item.projectName || item.projectId || "Unknown project";
            return {
              id: item.id,
              projectId: item.projectId,
              label: `${item.id} — ${typeLabel} (${projectLabel})`,
            };
          })
          .filter((c: ChangeRequestOption) => c.id);

        setChangeRequests(mapped);
      } catch {
        toast.error("Could not load change requests. Please try again.");
        setChangeRequests([]);
      } finally {
        setLoadingChangeRequests(false);
      }
    };

    loadProjects();
    loadChangeRequests();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setProjectId("");
      setChangeRequestId("");
      setWorkAllocation("");
      setControlsRequired("");
      setResponsibility("");
      setDateCompleted("");
      setChallenges("");
      setEffectiveness("");
      setErrors({});
    }
  }, [isOpen]);

  const filteredChangeRequests = useMemo(() => {
    if (!projectId) return changeRequests;
    return changeRequests.filter((cr) => cr.projectId === projectId);
  }, [changeRequests, projectId]);

  useEffect(() => {
    if (
      changeRequestId &&
      projectId &&
      !filteredChangeRequests.some((c) => c.id === changeRequestId)
    ) {
      setChangeRequestId("");
    }
  }, [projectId, filteredChangeRequests, changeRequestId]);

  if (!isOpen) return null;

  const clearFieldError = (key: keyof FormErrors) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateForm = (): boolean => {
    const next: FormErrors = {};

    if (!changeRequestId) {
      next.changeRequestId = "Please select a change request";
    }
    if (isBlank(workAllocation)) {
      next.workAllocation = "Work allocation & training is required";
    }
    if (isBlank(controlsRequired)) {
      next.controlsRequired = "Controls required during execution is required";
    }
    if (isBlank(responsibility)) {
      next.responsibility = "Responsibility is required";
    }
    if (!dateCompleted) {
      next.dateCompleted = "Date completed is required";
    }
    if (isBlank(challenges)) {
      next.challenges = "Challenges & lessons learnt is required";
    }
    if (isBlank(effectiveness)) {
      next.effectiveness = "Effectiveness of change is required";
    }

    setErrors(next);

    if (Object.keys(next).length > 0) {
      toast.error("Please fill in all required fields");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const result = await submitChangeRequestCompletion(changeRequestId, {
        workAllocationAndTrainingRequired: workAllocation.trim(),
        controlsRequiredDuringExecution: controlsRequired.trim(),
        responsibility: responsibility.trim(),
        dateCompleted,
        challengesAndLessonsLearnt: challenges.trim(),
        effectivenessOfChange: effectiveness.trim(),
      });

      if (result.success) {
        toast.success(result.message || "Feedback submitted successfully");
        onSubmitSuccess?.(result.data);
        onClose();
      } else {
        toast.error(result.message || "Failed to submit feedback");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to submit feedback");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectClass = (hasError?: boolean) =>
    `w-full px-3.5 py-2.5 bg-white border rounded-xl outline-none font-medium text-gray-800 appearance-none transition-all shadow-2xs disabled:opacity-60 ${
      hasError
        ? "border-red-400 focus:border-red-500"
        : "border-gray-200 focus:border-gray-400"
    }`;

  const textareaClass = (hasError?: boolean) =>
    `w-full min-h-[86px] px-3.5 py-2.5 border rounded-xl outline-none font-medium text-gray-800 placeholder-gray-400 resize-y transition-all shadow-2xs ${
      hasError
        ? "border-red-400 focus:border-red-500"
        : "border-gray-200 focus:border-gray-400"
    }`;

  const errorText = (msg?: string) =>
    msg ? (
      <p className="text-[11px] font-semibold text-red-500 mt-1">{msg}</p>
    ) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl border border-gray-100 overflow-hidden relative z-10 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">
        <div className="p-6 bg-gray-50/70 border-b border-gray-100 flex items-start gap-3.5 pr-14 relative">
          <div className="p-2.5 bg-white rounded-xl shadow-xs border border-gray-100 text-gray-500 shrink-0">
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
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
              Select a change request and fill in all completion / feedback
              details.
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
          noValidate
          className="p-6 overflow-y-auto space-y-5 text-xs text-gray-700 font-medium"
        >
          {/* Project — optional */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Project Name{" "}
              <span className="font-medium text-gray-400">
                (optional filter)
              </span>
            </label>
            <div className="relative">
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                disabled={loadingProjects}
                className={selectClass()}
              >
                <option value="">
                  {loadingProjects ? "Loading projects..." : "All projects"}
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
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                )}
              </div>
            </div>
          </div>

          {/* Change Request */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Change Request <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={changeRequestId}
                onChange={(e) => {
                  setChangeRequestId(e.target.value);
                  clearFieldError("changeRequestId");
                }}
                disabled={loadingChangeRequests}
                className={selectClass(!!errors.changeRequestId)}
              >
                <option value="">
                  {loadingChangeRequests
                    ? "Loading change requests..."
                    : "Select a change request"}
                </option>
                {filteredChangeRequests.length === 0 &&
                !loadingChangeRequests ? (
                  <option value="" disabled>
                    No change requests found
                  </option>
                ) : (
                  filteredChangeRequests.map((cr) => (
                    <option key={cr.id} value={cr.id}>
                      {cr.label}
                    </option>
                  ))
                )}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400">
                {loadingChangeRequests ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                )}
              </div>
            </div>
            {errorText(errors.changeRequestId)}
          </div>

          {/* Work Allocation */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Work Allocation & Training Required{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              value={workAllocation}
              onChange={(e) => {
                setWorkAllocation(e.target.value);
                clearFieldError("workAllocation");
              }}
              placeholder="Who is allocated to apply changes and which training is required..."
              maxLength={400}
              className={textareaClass(!!errors.workAllocation)}
            />
            <div className="flex justify-between">
              {errorText(errors.workAllocation)}
              <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide ml-auto">
                {workAllocation.length}/400
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Controls Required During Execution{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              value={controlsRequired}
              onChange={(e) => {
                setControlsRequired(e.target.value);
                clearFieldError("controlsRequired");
              }}
              placeholder="Add a note..."
              maxLength={400}
              className={textareaClass(!!errors.controlsRequired)}
            />
            <div className="flex justify-between">
              {errorText(errors.controlsRequired)}
              <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide ml-auto">
                {controlsRequired.length}/400
              </div>
            </div>
          </div>

          {/* Responsibility */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Responsibility <span className="text-red-500">*</span>
            </label>
            <textarea
              value={responsibility}
              onChange={(e) => {
                setResponsibility(e.target.value);
                clearFieldError("responsibility");
              }}
              placeholder="For communication of change, disposal of obsolete documents..."
              maxLength={400}
              className={textareaClass(!!errors.responsibility)}
            />
            <div className="flex justify-between">
              {errorText(errors.responsibility)}
              <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide ml-auto">
                {responsibility.length}/400
              </div>
            </div>
          </div>

          {/* Date Completed */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Date Completed <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={dateCompleted}
                onChange={(e) => {
                  setDateCompleted(e.target.value);
                  clearFieldError("dateCompleted");
                }}
                className={`w-full px-3.5 py-2.5 bg-white border rounded-xl outline-none font-medium text-gray-800 transition-all shadow-2xs ${
                  errors.dateCompleted
                    ? "border-red-400 focus:border-red-500"
                    : "border-gray-200 focus:border-gray-400"
                }`}
              />
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-gray-400 bg-white pl-2">
                <Calendar size={16} />
              </div>
            </div>
            {errorText(errors.dateCompleted)}
          </div>

          {/* Challenges */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Challenges & Lessons Learnt{" "}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              value={challenges}
              onChange={(e) => {
                setChallenges(e.target.value);
                clearFieldError("challenges");
              }}
              placeholder="Add a note..."
              maxLength={400}
              className={textareaClass(!!errors.challenges)}
            />
            <div className="flex justify-between">
              {errorText(errors.challenges)}
              <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide ml-auto">
                {challenges.length}/400
              </div>
            </div>
          </div>

          {/* Effectiveness */}
          <div className="space-y-1.5">
            <label className="block text-gray-800 font-bold">
              Effectiveness of Change <span className="text-red-500">*</span>
            </label>
            <textarea
              value={effectiveness}
              onChange={(e) => {
                setEffectiveness(e.target.value);
                clearFieldError("effectiveness");
              }}
              placeholder="Add a note..."
              maxLength={400}
              className={textareaClass(!!errors.effectiveness)}
            />
            <div className="flex justify-between">
              {errorText(errors.effectiveness)}
              <div className="text-right text-[10px] text-gray-400 font-semibold tracking-wide ml-auto">
                {effectiveness.length}/400
              </div>
            </div>
          </div>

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
              disabled={
                isSubmitting || loadingProjects || loadingChangeRequests
              }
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
