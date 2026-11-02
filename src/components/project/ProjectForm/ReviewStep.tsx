"use client";

import { Calendar, Flag, CheckCircle, Layers } from "lucide-react";
import { useUser } from "@/context/UserContext";

interface ReviewStepProps {
  formData: any;
  users: any[];
}

export default function ReviewStep({ formData, users }: ReviewStepProps) {
  const { realUser } = useUser();

  const getPriorityBadge = () => {
    switch (formData.priority) {
      case "high":
        return {
          color: "bg-red-50 border-red-100 text-red-700",
          icon: "text-red-600 fill-red-600",
          label: "High",
        };
      case "mid":
        return {
          color: "bg-amber-50 border-amber-100 text-amber-700",
          icon: "text-amber-600 fill-amber-600",
          label: "Mid",
        };
      case "low":
      default:
        return {
          color: "bg-green-50 border-green-100 text-green-700",
          icon: "text-green-600 fill-green-600",
          label: "Low",
        };
    }
  };

  const badge = getPriorityBadge();

  return (
    <div className="space-y-6">
      <div className="rounded-b-sm border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6">
        <div className="mb-2 flex items-center">
          <CheckCircle className="mr-4 h-12 w-12 flex-shrink-0 text-[var(--pt-text)]" />
          <h2 className="text-2xl font-bold text-[var(--pt-text)]">
            Review & Confirm
          </h2>
        </div>
        <p className="text-sm text-[var(--pt-muted)]">
          Please confirm project details before submitting.
        </p>
      </div>

      <div className="space-y-7 px-1">
        <div className="space-y-6 rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
              Project Name
            </label>
            <p className="text-lg font-bold text-[var(--pt-text)]">
              {formData.title || "Untitled Project"}
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
              Description
            </label>
            <p className="text-base leading-relaxed text-[var(--pt-muted)]">
              {formData.description || "No description provided."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 pt-2 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
                Deadline
              </label>
              <div className="flex items-center font-bold text-[var(--pt-text)]">
                <Calendar className="mr-2 h-5 w-5 text-[var(--pt-muted)]" />
                {formData.deadline || "No deadline set"}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
                Priority
              </label>
              <div
                className={`inline-flex items-center rounded-lg border px-3 py-1 ${badge.color}`}
              >
                <Flag className={`mr-2 h-3.5 w-3.5 ${badge.icon}`} />
                <span className="text-sm font-bold">{badge.label}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm">
          <label className="mb-3 block text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
            Approval Level
          </label>
          {formData.approvalLevelId ? (
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] shadow-sm">
                <Layers className="h-4 w-4 text-[var(--pt-accent)]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-[var(--pt-text)]">
                  {formData.approvalLevelType || "Selected Level"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {formData.approvalLevelGroupNames &&
                  formData.approvalLevelGroupNames.length > 0 ? (
                    formData.approvalLevelGroupNames.map(
                      (name: string, idx: number) => (
                        <span
                          key={idx}
                          className="inline-flex items-center rounded-md border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-2 py-0.5 text-[11px] font-medium text-[var(--pt-muted)]"
                        >
                          {name}
                        </span>
                      ),
                    )
                  ) : (
                    <span className="text-xs italic text-[var(--pt-muted)]">
                      No groups linked to this level
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-[var(--pt-border)] p-4 text-center">
              <p className="text-sm font-medium text-[var(--pt-muted)]">
                No approval level selected
              </p>
            </div>
          )}
        </div>

        <div>
          <label className="mb-4 ml-1 block text-sm font-bold text-[var(--pt-text)]">
            Project Members ({formData.teamLeads.length})
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {formData.teamLeads.length > 0 ? (
              formData.teamLeads.map((id: string) => {
                const lead = users.find((u) => u.id === id);
                const isCreator = id === realUser?.userId;

                return (
                  <div
                    key={id}
                    className={`flex items-center rounded-xl border-2 bg-[var(--pt-surface)] p-4 transition-colors ${
                      isCreator
                        ? "border-[var(--pt-accent-soft)]"
                        : "border-[var(--pt-border)] hover:border-[var(--pt-muted)]"
                    }`}
                  >
                    <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--pt-surface)] bg-[var(--pt-surface-hover)] text-xs font-bold text-[var(--pt-muted)] shadow-sm">
                      {lead?.firstName?.[0]}
                      {lead?.lastName?.[0]}
                    </div>
                    <div className="min-w-0 flex-1 truncate">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-bold text-[var(--pt-text)]">
                          {lead?.firstName} {lead?.lastName}
                        </p>
                        {isCreator && (
                          <span className="rounded bg-[var(--pt-accent)] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-tighter text-white">
                            Creator
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] font-medium tracking-tight text-[var(--pt-muted)]">
                        {lead?.email}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 rounded-xl border-2 border-dashed border-[var(--pt-border)] p-6 text-center">
                <p className="text-sm font-medium text-[var(--pt-muted)]">
                  No members selected
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
