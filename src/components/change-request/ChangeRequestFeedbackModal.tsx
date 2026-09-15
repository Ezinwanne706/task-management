// src/components/changeRequest/ChangeRequestFeedbackModal.tsx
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
      // Send both naming styles so PUT matches whatever the API accepts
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
    "w-full min-h-[80px] px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs font-medium text-gray-800";
  const readOnlyClass = `${fieldClass} bg-gray-50 cursor-default`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 flex flex-col w-full max-w-2xl max-h-[92vh] overflow-hidden bg-white border border-gray-100 shadow-xl rounded-2xl">
        <div className="flex items-start gap-3 p-6 pr-14 border-b border-gray-100 bg-gray-50/70">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {isView ? "View Request Feedback" : "Edit Request Feedback"}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-gray-500">
              {meta?.id || requestId}
              {meta?.projectName ? ` · ${meta.projectName}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="absolute p-1.5 text-gray-400 bg-white border border-gray-200 rounded-lg top-5 right-5 hover:bg-gray-100"
          >
            <X size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="p-6 space-y-4 overflow-y-auto text-xs font-medium text-gray-700"
          >
            {!hasAnyFeedback && isView && (
              <div className="px-3 py-2 text-amber-700 border border-amber-200 rounded-xl bg-amber-50">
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
                <label className="block font-bold text-gray-800">{label}</label>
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
              <label className="block font-bold text-gray-800">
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
                  className={`w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-xs font-medium ${
                    isView ? "bg-gray-50" : "bg-white"
                  }`}
                />
                <div className="absolute inset-y-0 flex items-center pointer-events-none right-4 text-gray-400">
                  <Calendar size={16} />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50"
              >
                {isView ? "Close" : "Cancel"}
              </button>
              {!isView && (
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-[#1C1F26] rounded-xl hover:bg-gray-800 disabled:bg-gray-400"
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
