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
  /** Prefill from table row Actions */
  initialProjectId?: string | null;
  initialChangeRequestId?: string | null;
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
  initialProjectId = null,
  initialChangeRequestId = null,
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
    setProjectId(initialProjectId || "");
    setChangeRequestId(initialChangeRequestId || "");
  }, [isOpen, initialProjectId, initialChangeRequestId]);

  useEffect(() => {
    if (!isOpen) return;

    const loadProjects = async () => {
      setLoadingProjects(true);
      try {
        const token = Cookies.get("accessToken");
        const organizationId = Cookies.get("organizationId");
        const BASE_URL = (
          process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL || ""
        ).replace(/\/+$/, "");

        if (!BASE_URL) {
          toast.error("Reporting API is not configured");
          setProjects([]);
          return;
        }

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
    if (!changeRequestId || !projectId) return;
    if (!filteredChangeRequests.some((c) => c.id === changeRequestId)) {
      if (loadingChangeRequests) return;
      if (
        initialChangeRequestId &&
        changeRequestId === initialChangeRequestId
      ) {
        return;
      }
      setChangeRequestId("");
    }
  }, [
    projectId,
    filteredChangeRequests,
    changeRequestId,
    loadingChangeRequests,
    initialChangeRequestId,
  ]);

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
    `w-full appearance-none rounded-xl border bg-[var(--pt-surface)] px-3.5 py-2.5 font-medium text-[var(--pt-text)] outline-none transition-all shadow-2xs disabled:opacity-60 ${
      hasError
        ? "border-red-400 focus:border-red-500"
        : "border-[var(--pt-border)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
    }`;

  const textareaClass = (hasError?: boolean) =>
    `w-full min-h-[86px] resize-y rounded-xl border bg-[var(--pt-surface)] px-3.5 py-2.5 font-medium text-[var(--pt-text)] outline-none transition-all placeholder:text-[var(--pt-muted)] shadow-2xs ${
      hasError
        ? "border-red-400 focus:border-red-500"
        : "border-[var(--pt-border)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
    }`;

  const errorText = (msg?: string) =>
    msg ? (
      <p className="mt-1 text-[11px] font-semibold text-red-500">{msg}</p>
    ) : null;

  const prefilledFromRow = Boolean(initialChangeRequestId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 duration-200 backdrop-blur-xs animate-in fade-in">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xl duration-200 animate-in zoom-in-95">
        <div className="relative flex items-start gap-3.5 border-b border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6 pr-14">
          <div className="shrink-0 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2.5 text-[var(--pt-muted)] shadow-xs">
            <svg
              className="h-6 w-6"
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
            <h2 className="text-base font-bold tracking-tight text-[var(--pt-text)]">
              Add Request Feedback
            </h2>
            <p className="mt-0.5 text-xs font-medium leading-relaxed text-[var(--pt-muted)]">
              {prefilledFromRow
                ? "Change request pre-selected from the table. Complete the feedback fields below."
                : "Select a change request and fill in all completion / feedback details."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-1.5 text-[var(--pt-muted)] shadow-2xs transition-colors hover:bg-[var(--pt-accent-soft)] hover:text-[var(--pt-text)]"
          >
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 overflow-y-auto p-6 text-xs font-medium text-[var(--pt-text)]"
        >
          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
              Project Name{" "}
              <span className="font-medium text-[var(--pt-muted)]">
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
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[var(--pt-muted)]">
                {loadingProjects ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <svg
                    className="h-4 w-4"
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

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[var(--pt-muted)]">
                {loadingChangeRequests ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <svg
                    className="h-4 w-4"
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

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
              <div className="ml-auto text-right text-[10px] font-semibold tracking-wide text-[var(--pt-muted)]">
                {workAllocation.length}/400
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
              <div className="ml-auto text-right text-[10px] font-semibold tracking-wide text-[var(--pt-muted)]">
                {controlsRequired.length}/400
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
              <div className="ml-auto text-right text-[10px] font-semibold tracking-wide text-[var(--pt-muted)]">
                {responsibility.length}/400
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
                className={`w-full rounded-xl border bg-[var(--pt-surface)] px-3.5 py-2.5 font-medium text-[var(--pt-text)] outline-none transition-all shadow-2xs ${
                  errors.dateCompleted
                    ? "border-red-400 focus:border-red-500"
                    : "border-[var(--pt-border)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
                }`}
              />
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center bg-[var(--pt-surface)] pl-2 text-[var(--pt-muted)]">
                <Calendar size={16} />
              </div>
            </div>
            {errorText(errors.dateCompleted)}
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
              <div className="ml-auto text-right text-[10px] font-semibold tracking-wide text-[var(--pt-muted)]">
                {challenges.length}/400
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-[var(--pt-text)]">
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
              <div className="ml-auto text-right text-[10px] font-semibold tracking-wide text-[var(--pt-muted)]">
                {effectiveness.length}/400
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[var(--pt-border)] pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-5 py-2.5 text-xs font-bold text-[var(--pt-muted)] shadow-2xs transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isSubmitting || loadingProjects || loadingChangeRequests
              }
              className="flex items-center gap-1.5 rounded-xl bg-[var(--pt-text)] px-5 py-2.5 text-xs font-bold text-[var(--pt-bg)] shadow-sm transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--pt-bg)] border-t-transparent" />
              ) : null}
              Submit →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
