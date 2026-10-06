// src/components/change-request/ChangeRequestFeedbackModal.tsx
"use client";

import React, { useEffect, useState } from "react";
import { X, Calendar, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { getChangeRequestById } from "@/actions/change-request/getChangeRequestById";
import { submitChangeRequestCompletion } from "@/actions/change-request/submitChangeRequestCompletion";

export type FeedbackModalMode = "view" | "edit";

interface Props {
  isOpen: boolean;
  mode: FeedbackModalMode;
  requestId: string | null;
  onClose: () => void;
  onSaved?: () => void;
}

type FeedbackFields = {
  workAllocation: string;
  controlsRequired: string;
  responsibility: string;
  dateCompleted: string;
  challenges: string;
  effectiveness: string;
};

const empty: FeedbackFields = {
  workAllocation: "",
  controlsRequired: "",
  responsibility: "",
  dateCompleted: "",
  challenges: "",
  effectiveness: "",
};

/** Support both API naming styles */
function pickFeedbackFields(d: any): FeedbackFields {
  const workAllocation =
    d.workAllocationTrainingRequired ??
    d.workAllocationAndTrainingRequired ??
    "";

  const controlsRequired =
    d.controlsRequiredDuringExecution ?? d.controlsRequired ?? "";

  const responsibility = d.responsibility ?? "";

  const rawDate = d.dateCompleted ?? "";
  const dateCompleted = rawDate ? String(rawDate).slice(0, 10) : "";

  const challenges =
    d.challengesLessonsLearnt ?? d.challengesAndLessonsLearnt ?? "";

  const effectiveness = d.effectivenessOfChange ?? "";

  return {
    workAllocation: String(workAllocation || ""),
    controlsRequired: String(controlsRequired || ""),
    responsibility: String(responsibility || ""),
    dateCompleted,
    challenges: String(challenges || ""),
    effectiveness: String(effectiveness || ""),
  };
}

export default function ChangeRequestFeedbackModal({
  isOpen,
  mode,
  requestId,
  onClose,
  onSaved,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fields, setFields] = useState<FeedbackFields>(empty);
  const [meta, setMeta] = useState<{ id: string; projectName?: string } | null>(
    null,
  );

  useEffect(() => {
    if (!isOpen || !requestId) return;

    const load = async () => {
      setLoading(true);
      try {
        const result = await getChangeRequestById(requestId);
        if (!result.success || !result.data) {
          toast.error(result.message || "Failed to load feedback");
          setFields(empty);
          setMeta(null);
          return;
        }

        const d: any = result.data;
        setMeta({
          id: d.id,
          projectName: d.projectName || d.projectId,
        });
        setFields(pickFeedbackFields(d));
      } catch {
        toast.error("Failed to load feedback");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isOpen, requestId]);

  if (!isOpen) return null;

  const isView = mode === "view";
  const hasAnyFeedback = Object.values(fields).some((v) => String(v).trim());

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId) return;
    if (!fields.dateCompleted) {
      toast.error("Please select the date completed");
      return;
    }

    setSaving(true);
    try {
      const result = await submitChangeRequestCompletion(requestId, {
        workAllocationAndTrainingRequired: fields.workAllocation,
        controlsRequiredDuringExecution: fields.controlsRequired,
        responsibility: fields.responsibility,
        dateCompleted: fields.dateCompleted,
        challengesAndLessonsLearnt: fields.challenges,
        effectivenessOfChange: fields.effectiveness,
      } as any);

      if (result.success) {
        toast.success(result.message || "Feedback updated successfully");
        onSaved?.();
        onClose();
      } else {
        toast.error(result.message || "Failed to update feedback");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update feedback");
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full min-h-[80px] rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]";
  const readOnlyClass = `${fieldClass} cursor-default bg-[var(--pt-surface-hover)] focus:ring-0`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xl">
        <div className="flex items-start gap-3 border-b border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6 pr-14">
          <div>
            <h2 className="text-base font-bold text-[var(--pt-text)]">
              {isView ? "View Request Feedback" : "Edit Request Feedback"}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-[var(--pt-muted)]">
              {meta?.id || requestId}
              {meta?.projectName ? ` · ${meta.projectName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-1.5 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-accent-soft)] hover:text-[var(--pt-text)]"
          >
            <X size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-muted)]" />
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="space-y-4 overflow-y-auto p-6 text-xs font-medium text-[var(--pt-text)]"
          >
            {!hasAnyFeedback && isView && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400">
                No feedback has been submitted for this change request yet.
              </div>
            )}

            {(
              [
                ["workAllocation", "Work Allocation & Training Required"],
                ["controlsRequired", "Controls Required During Execution"],
                ["responsibility", "Responsibility"],
                ["challenges", "Challenges & Lessons Learnt"],
                ["effectiveness", "Effectiveness of Change"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <label className="block font-bold text-[var(--pt-text)]">
                  {label}
                </label>
                <textarea
                  value={fields[key]}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, [key]: e.target.value }))
                  }
                  readOnly={isView}
                  maxLength={400}
                  className={isView ? readOnlyClass : fieldClass}
                />
              </div>
            ))}

            <div className="space-y-1.5">
              <label className="block font-bold text-[var(--pt-text)]">
                Date Completed
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={fields.dateCompleted}
                  onChange={(e) =>
                    setFields((f) => ({ ...f, dateCompleted: e.target.value }))
                  }
                  readOnly={isView}
                  required={!isView}
                  className={`w-full rounded-xl border border-[var(--pt-border)] px-3.5 py-2.5 text-xs font-medium text-[var(--pt-text)] outline-none transition-all focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)] ${
                    isView
                      ? "cursor-default bg-[var(--pt-surface-hover)]"
                      : "bg-[var(--pt-surface)]"
                  }`}
                />
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[var(--pt-muted)]">
                  <Calendar size={16} />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-[var(--pt-border)] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-5 py-2.5 text-xs font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
              >
                {isView ? "Close" : "Cancel"}
              </button>
              {!isView && (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--pt-text)] px-5 py-2.5 text-xs font-bold text-[var(--pt-bg)] transition-all hover:opacity-90 disabled:opacity-50"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  Save Feedback
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
