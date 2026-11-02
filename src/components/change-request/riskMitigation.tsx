"use client";

import React, { useState, useEffect } from "react";
import { FileText, Flag, Plus, ChevronDown, X } from "lucide-react";
import {
  PriorityBadge,
  getPriorityStyles,
  type Priority,
} from "@/components/common/StatusBadge";

interface StepProps {
  data: any;
  updateFields: (fields: any) => void;
  errors?: Record<string, string>;
}

function toPriority(value?: string): Priority {
  const v = (value || "LOW").toUpperCase();
  if (v === "MEDIUM" || v === "MID") return "MID";
  if (v === "HIGH" || v === "CRITICAL") return "HIGH";
  return "LOW";
}

function prioritySelectClass(value?: string) {
  const styles = getPriorityStyles(toPriority(value));
  return `${styles.bg} ${styles.text} ${styles.border}`;
}

function priorityIconClass(value?: string) {
  return getPriorityStyles(toPriority(value)).icon;
}

export default function RiskMitigationSection({
  data,
  updateFields,
  errors = {},
}: StepProps) {
  const dropdownBase =
    "w-full cursor-pointer appearance-none rounded-xl border p-2.5 pl-8 pr-8 text-xs font-bold outline-none transition-colors focus:ring-2 focus:ring-[var(--pt-accent-soft)]";

  const inputBase =
    "w-full rounded-xl border bg-[var(--pt-surface)] p-3 text-sm text-[var(--pt-text)] outline-none transition-all placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)]";

  const [riskEntries, setRiskEntries] = useState<any[]>(
    data?.riskEntries || [],
  );
  const [isMultipleMode, setIsMultipleMode] = useState(
    data?.riskEntries?.length > 1 || false,
  );

  const [currentRisk, setCurrentRisk] = useState({
    potentialRisk: "",
    impact: "",
    likelihoodOfRisk: "LOW",
    impactValue: "LOW",
    riskValue: "LOW",
    mitigation: "",
  });

  useEffect(() => {
    if (data?.riskEntries) {
      setRiskEntries(data.riskEntries);
    }
  }, [data?.riskEntries]);

  const updateCurrentRisk = (field: string, value: string) => {
    setCurrentRisk((prev) => ({ ...prev, [field]: value }));
  };

  const addRiskEntry = () => {
    if (
      !currentRisk.potentialRisk.trim() ||
      !currentRisk.impact.trim() ||
      !currentRisk.mitigation.trim()
    ) {
      const newErrors: Record<string, string> = {};
      if (!currentRisk.potentialRisk.trim())
        newErrors.potentialRisk = "Potential risk is required";
      if (!currentRisk.impact.trim()) newErrors.impact = "Impact is required";
      if (!currentRisk.mitigation.trim())
        newErrors.mitigation = "Mitigation is required";
      updateFields({ riskErrors: newErrors });
      return;
    }

    const newEntry = {
      id: `risk-${Date.now()}`,
      ...currentRisk,
    };

    const updatedEntries = [...riskEntries, newEntry];
    setRiskEntries(updatedEntries);
    updateFields({
      riskEntries: updatedEntries,
      potentialRisk: currentRisk.potentialRisk,
      impact: currentRisk.impact,
      likelihoodOfRisk: currentRisk.likelihoodOfRisk,
      impactValue: currentRisk.impactValue,
      riskValue: currentRisk.riskValue,
      mitigation: currentRisk.mitigation,
    });

    setCurrentRisk({
      potentialRisk: "",
      impact: "",
      likelihoodOfRisk: "LOW",
      impactValue: "LOW",
      riskValue: "LOW",
      mitigation: "",
    });

    updateFields({ riskErrors: {} });
    setIsMultipleMode(true);
  };

  const removeRiskEntry = (id: string) => {
    const updatedEntries = riskEntries.filter((entry) => entry.id !== id);
    setRiskEntries(updatedEntries);
    updateFields({ riskEntries: updatedEntries });

    if (updatedEntries.length === 0) {
      updateFields({
        potentialRisk: "",
        impact: "",
        likelihoodOfRisk: "LOW",
        impactValue: "LOW",
        riskValue: "LOW",
        mitigation: "",
      });
      setIsMultipleMode(false);
    }
  };

  const switchToSingle = () => {
    if (isMultipleMode && riskEntries.length > 1) {
      if (
        !confirm(
          "Switching to single mode will keep only the first risk. Continue?",
        )
      ) {
        return;
      }
      const firstRisk = riskEntries[0];
      if (firstRisk) {
        setRiskEntries([firstRisk]);
        updateFields({
          riskEntries: [firstRisk],
          potentialRisk: firstRisk.potentialRisk,
          impact: firstRisk.impact,
          likelihoodOfRisk: firstRisk.likelihoodOfRisk,
          impactValue: firstRisk.impactValue,
          riskValue: firstRisk.riskValue,
          mitigation: firstRisk.mitigation,
        });
      }
    } else if (isMultipleMode && riskEntries.length === 1) {
      const firstRisk = riskEntries[0];
      updateFields({
        potentialRisk: firstRisk.potentialRisk,
        impact: firstRisk.impact,
        likelihoodOfRisk: firstRisk.likelihoodOfRisk,
        impactValue: firstRisk.impactValue,
        riskValue: firstRisk.riskValue,
        mitigation: firstRisk.mitigation,
      });
    }
    setIsMultipleMode(false);
  };

  const switchToMultiple = () => {
    if (
      !isMultipleMode &&
      riskEntries.length === 0 &&
      data.potentialRisk &&
      data.impact &&
      data.mitigation
    ) {
      const seeded = {
        id: `risk-${Date.now()}`,
        potentialRisk: data.potentialRisk,
        impact: data.impact,
        likelihoodOfRisk: data.likelihoodOfRisk || "LOW",
        impactValue: data.impactValue || "LOW",
        riskValue: data.riskValue || "LOW",
        mitigation: data.mitigation,
      };
      setRiskEntries([seeded]);
      updateFields({ riskEntries: [seeded] });
    }
    setIsMultipleMode(true);
  };

  const updateSingleRisk = (field: string, value: any) => {
    updateFields({ [field]: value });

    if (riskEntries.length > 0) {
      const updatedEntries = riskEntries.map((entry, index) => {
        if (index === 0) {
          return { ...entry, [field]: value };
        }
        return entry;
      });
      setRiskEntries(updatedEntries);
      updateFields({ riskEntries: updatedEntries });
    }
  };

  const PrioritySelect = ({
    label,
    value,
    onChange,
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
  }) => {
    const current = value || "LOW";
    return (
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[var(--pt-text)]">
          {label}
        </label>
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-2.5 z-10">
            <Flag
              size={14}
              className={priorityIconClass(current)}
              fill="currentColor"
              strokeWidth={2}
            />
          </span>
          <select
            className={`${dropdownBase} ${prioritySelectClass(current)}`}
            value={current}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <span className="pointer-events-none absolute right-2.5 z-10 text-[var(--pt-muted)]">
            <ChevronDown size={14} strokeWidth={2} />
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 duration-200 animate-in fade-in">
      <div className="mb-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-1 items-start gap-3 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4">
          <div className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 text-[var(--pt-muted)] shadow-sm">
            <FileText size={20} />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--pt-text)]">
              Risk & Mitigation
            </h2>
            <p className="mt-0.5 text-xs text-[var(--pt-muted)]">
              Fill in the basic details that describe the project change. You
              can always update later
            </p>
          </div>
        </div>

        <div className="flex w-fit shrink-0 flex-col items-end gap-1">
          <div className="flex rounded-lg bg-[var(--pt-surface-hover)] p-1">
            <button
              type="button"
              onClick={switchToSingle}
              className={`rounded-md px-4 py-2 text-sm font-bold transition-all ${
                !isMultipleMode
                  ? "bg-[var(--pt-text)] text-[var(--pt-bg)] shadow-sm"
                  : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              }`}
            >
              Single
            </button>
            <button
              type="button"
              onClick={switchToMultiple}
              className={`rounded-md px-4 py-2 text-sm font-bold transition-all ${
                isMultipleMode
                  ? "bg-[var(--pt-text)] text-[var(--pt-bg)] shadow-sm"
                  : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              }`}
            >
              Multiple
            </button>
          </div>
          {isMultipleMode && (
            <span className="text-[10px] font-medium text-[var(--pt-muted)]">
              {riskEntries.length} risk{riskEntries.length !== 1 ? "s" : ""}{" "}
              added
            </span>
          )}
        </div>
      </div>

      {isMultipleMode && riskEntries.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-[var(--pt-muted)]">
            Added Risks ({riskEntries.length})
          </p>
          {riskEntries.map((entry, index) => (
            <div
              key={entry.id}
              className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div>
                      <p className="text-xs font-bold text-[var(--pt-muted)]">
                        Risk #{index + 1}
                      </p>
                      <p className="text-sm font-medium text-[var(--pt-text)]">
                        {entry.potentialRisk}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--pt-muted)]">
                        Impact
                      </p>
                      <p className="text-sm font-medium text-[var(--pt-text)]">
                        {entry.impact}
                      </p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-bold text-[var(--pt-muted)]">
                        Risk Value
                      </p>
                      <PriorityBadge priority={toPriority(entry.riskValue)} />
                    </div>
                    <div className="flex flex-wrap gap-2 md:col-span-3">
                      <PriorityBadge
                        priority={toPriority(entry.likelihoodOfRisk)}
                      />
                      <span className="self-center text-[10px] font-medium text-[var(--pt-muted)]">
                        Likelihood
                      </span>
                      <PriorityBadge priority={toPriority(entry.impactValue)} />
                      <span className="self-center text-[10px] font-medium text-[var(--pt-muted)]">
                        Impact value
                      </span>
                    </div>
                    <div className="md:col-span-3">
                      <p className="text-xs font-bold text-[var(--pt-muted)]">
                        Mitigation
                      </p>
                      <p className="text-sm text-[var(--pt-text)]">
                        {entry.mitigation}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeRiskEntry(entry.id)}
                  className="p-1 text-[var(--pt-muted)] transition-colors hover:text-red-500"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isMultipleMode ? (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--pt-text)]">
              Potential Risk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Marketing Website Version 2"
              className={`${inputBase} ${
                errors.potentialRisk
                  ? "border-red-500"
                  : "border-[var(--pt-border)]"
              }`}
              value={data.potentialRisk || ""}
              onChange={(e) =>
                updateSingleRisk("potentialRisk", e.target.value)
              }
            />
            {errors.potentialRisk && (
              <p className="text-xs text-red-500">{errors.potentialRisk}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--pt-text)]">
              Impact <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Marketing Website Version 2"
              className={`${inputBase} ${
                errors.impact ? "border-red-500" : "border-[var(--pt-border)]"
              }`}
              value={data.impact || ""}
              onChange={(e) => updateSingleRisk("impact", e.target.value)}
            />
            {errors.impact && (
              <p className="text-xs text-red-500">{errors.impact}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <PrioritySelect
              label="Likelihood of Risk"
              value={data.likelihoodOfRisk || "LOW"}
              onChange={(v) => updateSingleRisk("likelihoodOfRisk", v)}
            />
            <PrioritySelect
              label="Impact Value"
              value={data.impactValue || "LOW"}
              onChange={(v) => updateSingleRisk("impactValue", v)}
            />
            <PrioritySelect
              label="Risk Value"
              value={data.riskValue || "LOW"}
              onChange={(v) => updateSingleRisk("riskValue", v)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--pt-text)]">
              Mitigation <span className="text-red-500">*</span>
            </label>
            <textarea
              placeholder="Add a note..."
              maxLength={400}
              rows={3}
              className={`${inputBase} resize-none ${
                errors.mitigation
                  ? "border-red-500"
                  : "border-[var(--pt-border)]"
              }`}
              value={data.mitigation || ""}
              onChange={(e) => updateSingleRisk("mitigation", e.target.value)}
            />
            <div className="flex justify-between text-[10px]">
              <span className="text-red-500">{errors.mitigation}</span>
              <span className="font-medium text-[var(--pt-muted)]">
                {data.mitigation?.length || 0}/400
              </span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (data.potentialRisk && data.impact && data.mitigation) {
                  const newEntry = {
                    id: `risk-${Date.now()}`,
                    potentialRisk: data.potentialRisk,
                    impact: data.impact,
                    likelihoodOfRisk: data.likelihoodOfRisk || "LOW",
                    impactValue: data.impactValue || "LOW",
                    riskValue: data.riskValue || "LOW",
                    mitigation: data.mitigation,
                  };
                  setRiskEntries([newEntry]);
                  updateFields({ riskEntries: [newEntry] });
                  setIsMultipleMode(true);
                  updateFields({
                    potentialRisk: "",
                    impact: "",
                    likelihoodOfRisk: "LOW",
                    impactValue: "LOW",
                    riskValue: "LOW",
                    mitigation: "",
                  });
                } else {
                  const newErrors: Record<string, string> = {};
                  if (!data.potentialRisk)
                    newErrors.potentialRisk = "Potential risk is required";
                  if (!data.impact) newErrors.impact = "Impact is required";
                  if (!data.mitigation)
                    newErrors.mitigation = "Mitigation is required";
                  updateFields({ riskErrors: newErrors });
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--pt-text)] px-4 py-2 text-xs font-bold text-[var(--pt-bg)] transition-opacity hover:opacity-90"
            >
              <Plus size={14} /> Add Another Risk
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-4">
          <p className="mb-3 text-xs font-bold text-[var(--pt-muted)]">
            Add New Risk
          </p>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--pt-text)]">
                Potential Risk <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Marketing Website Version 2"
                className={`${inputBase} ${
                  errors.potentialRisk
                    ? "border-red-500"
                    : "border-[var(--pt-border)]"
                }`}
                value={currentRisk.potentialRisk}
                onChange={(e) =>
                  updateCurrentRisk("potentialRisk", e.target.value)
                }
              />
              {errors.potentialRisk && (
                <p className="text-xs text-red-500">{errors.potentialRisk}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--pt-text)]">
                Impact <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Marketing Website Version 2"
                className={`${inputBase} ${
                  errors.impact ? "border-red-500" : "border-[var(--pt-border)]"
                }`}
                value={currentRisk.impact}
                onChange={(e) => updateCurrentRisk("impact", e.target.value)}
              />
              {errors.impact && (
                <p className="text-xs text-red-500">{errors.impact}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <PrioritySelect
                label="Likelihood of Risk"
                value={currentRisk.likelihoodOfRisk}
                onChange={(v) => updateCurrentRisk("likelihoodOfRisk", v)}
              />
              <PrioritySelect
                label="Impact Value"
                value={currentRisk.impactValue}
                onChange={(v) => updateCurrentRisk("impactValue", v)}
              />
              <PrioritySelect
                label="Risk Value"
                value={currentRisk.riskValue}
                onChange={(v) => updateCurrentRisk("riskValue", v)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--pt-text)]">
                Mitigation <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Add a note..."
                maxLength={400}
                rows={3}
                className={`${inputBase} resize-none ${
                  errors.mitigation
                    ? "border-red-500"
                    : "border-[var(--pt-border)]"
                }`}
                value={currentRisk.mitigation}
                onChange={(e) =>
                  updateCurrentRisk("mitigation", e.target.value)
                }
              />
              <div className="flex justify-between text-[10px]">
                <span className="text-red-500">{errors.mitigation}</span>
                <span className="font-medium text-[var(--pt-muted)]">
                  {currentRisk.mitigation?.length || 0}/400
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={addRiskEntry}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--pt-text)] px-4 py-2 text-xs font-bold text-[var(--pt-bg)] transition-opacity hover:opacity-90"
              >
                <Plus size={14} /> Add Risk to List
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[var(--pt-text)]">
          Change Category <span className="text-red-500">*</span>
        </label>
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-2.5 z-10">
            <Flag
              size={14}
              className={priorityIconClass(data.changeCategory || "LOW")}
              fill="currentColor"
              strokeWidth={2}
            />
          </span>
          <select
            className={`w-full appearance-none rounded-xl border p-3 pl-8 pr-8 text-sm font-bold outline-none transition-colors focus:ring-2 focus:ring-[var(--pt-accent-soft)] ${prioritySelectClass(
              data.changeCategory || "LOW",
            )} ${errors.changeCategory ? "border-red-500" : ""}`}
            value={data.changeCategory || "LOW"}
            onChange={(e) => updateFields({ changeCategory: e.target.value })}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
          <span className="pointer-events-none absolute right-3 z-10 text-[var(--pt-muted)]">
            <ChevronDown size={14} strokeWidth={2} />
          </span>
        </div>
        {errors.changeCategory && (
          <p className="text-xs text-red-500">{errors.changeCategory}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[var(--pt-text)]">
          Benefits of Change
        </label>
        <textarea
          placeholder="Add a note..."
          rows={3}
          className={`${inputBase} resize-none border-[var(--pt-border)]`}
          value={data.riskBenefitsNotes || ""}
          onChange={(e) => updateFields({ riskBenefitsNotes: e.target.value })}
        />
      </div>
    </div>
  );
}
