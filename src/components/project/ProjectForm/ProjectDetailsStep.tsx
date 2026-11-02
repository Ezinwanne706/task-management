"use client";

import { Calendar, ChevronDown } from "lucide-react";
import { useRef } from "react";
import { Field } from "formik";
import { PriorityBadge } from "@/components/common/StatusBadge";

interface Props {
  formData: any;
  handleInputChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
}

const mapPriorityToBadge = (priority: string): "LOW" | "MID" | "HIGH" => {
  switch (priority?.toLowerCase()) {
    case "high":
      return "HIGH";
    case "mid":
      return "MID";
    case "low":
    default:
      return "LOW";
  }
};

export default function ProjectDetailsStep({
  formData,
  handleInputChange,
}: Props) {
  const deadlineInputRef = useRef<HTMLInputElement>(null);

  const handleCalendarClick = () => {
    deadlineInputRef.current?.showPicker?.() ||
      deadlineInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-b-sm border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6">
        <div className="mb-2 flex items-center">
          <img
            src="/Page Facing Up.svg"
            alt="Details"
            className="mr-4 h-12 w-12 flex-shrink-0"
          />
          <h2 className="text-2xl font-bold text-[var(--pt-text)]">
            Project Information
          </h2>
        </div>
        <p className="text-sm text-[var(--pt-muted)]">
          Fill in the basic details. You can update later.
        </p>
      </div>

      <div className="space-y-7">
        {/* Project Name */}
        <div>
          <label className="mb-2 ml-1 block text-sm font-bold text-[var(--pt-text)]">
            Project Name
          </label>
          <Field
            as="input"
            type="text"
            name="title"
            placeholder="e.g. Website Redesign"
            onChange={handleInputChange}
            className="block w-full rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 text-base text-[var(--pt-text)] shadow-sm outline-none transition placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 ml-1 block text-sm font-bold text-[var(--pt-text)]">
            Description
          </label>
          <Field
            as="textarea"
            name="description"
            rows={4}
            placeholder="Enter project description..."
            onChange={handleInputChange}
            className="block w-full rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 text-base text-[var(--pt-text)] shadow-sm outline-none transition placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {/* Deadline */}
          <div>
            <label className="mb-2 ml-1 block text-sm font-bold text-[var(--pt-text)]">
              Deadline
            </label>
            <div className="relative">
              <Field
                innerRef={deadlineInputRef}
                type="date"
                name="deadline"
                onChange={handleInputChange}
                className={`
                  block w-full cursor-pointer rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 pr-12 text-base shadow-sm outline-none transition-all focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]
                  [&::-webkit-calendar-picker-indicator]:pointer-events-none
                  [&::-webkit-calendar-picker-indicator]:opacity-0
                  ${!formData.deadline ? "text-transparent" : "text-[var(--pt-text)]"}
                `}
              />

              {!formData.deadline && (
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base text-[var(--pt-muted)]">
                  Select due date
                </span>
              )}

              <Calendar
                onClick={handleCalendarClick}
                className="absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 cursor-pointer text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="mb-2 ml-1 block text-sm font-bold text-[var(--pt-text)]">
              Priority
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute top-1/2 left-3 flex -translate-y-1/2 items-center">
                <PriorityBadge
                  priority={mapPriorityToBadge(formData.priority)}
                />
              </div>

              <Field
                as="select"
                name="priority"
                onChange={handleInputChange}
                className="block w-full cursor-pointer appearance-none rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 text-base text-[var(--pt-text)] shadow-sm outline-none transition focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
              >
                <option value="low">Low</option>
                <option value="mid">Mid</option>
                <option value="high">High</option>
              </Field>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-[var(--pt-muted)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
