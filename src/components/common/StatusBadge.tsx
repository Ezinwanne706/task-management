"use client";

import React from "react";
import { Flag } from "lucide-react";

export type TaskStatus = "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
export type Priority = "LOW" | "MID" | "HIGH";
export type ApprovalStatus = "PENDING" | "APPROVED" | "DECLINED";

const TASK_STATUS_STYLES: Record<
  TaskStatus,
  { bg: string; text: string; border: string }
> = {
  TO_DO: {
    bg: "bg-[#F2F4F7]",
    text: "text-[#344054]",
    border: "border-[#EAECF0]",
  },
  IN_PROGRESS: {
    bg: "bg-[#EFF8FF]",
    text: "text-[#175CD3]",
    border: "border-[#B2DDFF]",
  },
  COMPLETED: {
    bg: "bg-[#ECFDF3]",
    text: "text-[#027A48]",
    border: "border-[#ABEFC6]",
  },
  OVERDUE: {
    bg: "bg-[#FFF1F0]",
    text: "text-[#D92D20]",
    border: "border-[#FEE4E2]",
  },
};

const PRIORITY_STYLES: Record<
  Priority,
  { bg: string; text: string; border: string; icon: string }
> = {
  LOW: {
    bg: "bg-[#ECFDF3]",
    text: "text-[#027A48]",
    border: "border-[#ABEFC6]",
    icon: "text-[#12B76A]",
  },
  MID: {
    bg: "bg-[#FFFAEB]",
    text: "text-[#B54708]",
    border: "border-[#FEF0C7]",
    icon: "text-[#F79009]",
  },
  HIGH: {
    bg: "bg-[#FFF1F0]",
    text: "text-[#D92D20]",
    border: "border-[#FEE4E2]",
    icon: "text-[#D92D20]",
  },
};

const APPROVAL_STATUS_STYLES: Record<
  ApprovalStatus,
  { bg: string; text: string; border: string }
> = {
  PENDING: {
    bg: "bg-[#FFFAEB]",
    text: "text-[#B54708]",
    border: "border-[#FEF0C7]",
  },
  APPROVED: {
    bg: "bg-[#ECFDF3]",
    text: "text-[#027A48]",
    border: "border-[#ABEFC6]",
  },
  DECLINED: {
    bg: "bg-[#FFF1F0]",
    text: "text-[#D92D20]",
    border: "border-[#FEE4E2]",
  },
};

function normalizeTaskStatus(raw?: string | null): TaskStatus {
  const v = String(raw || "")
    .toUpperCase()
    .trim()
    .replace(/\s+/g, "_");

  if (v === "IN_PROGRESS" || v === "INPROGRESS") return "IN_PROGRESS";
  if (v === "COMPLETED" || v === "DONE") return "COMPLETED";
  if (v === "OVERDUE") return "OVERDUE";
  return "TO_DO";
}

function taskStatusLabel(status: TaskStatus): string {
  switch (status) {
    case "IN_PROGRESS":
      return "IN PROGRESS";
    case "TO_DO":
      return "TO DO";
    case "COMPLETED":
      return "COMPLETED";
    case "OVERDUE":
      return "OVERDUE";
    default:
      return String(status).replace(/_/g, " ").toUpperCase();
  }
}

interface StatusBadgeProps {
  status: TaskStatus | string;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const key = normalizeTaskStatus(status);
  const styles = TASK_STATUS_STYLES[key];

  return (
    <span
      className={`inline-flex max-w-full items-center justify-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      {taskStatusLabel(key)}
    </span>
  );
}

interface PriorityBadgeProps {
  priority: Priority | string;
  className?: string;
}

export function PriorityBadge({
  priority,
  className = "",
}: PriorityBadgeProps) {
  const v = String(priority || "")
    .toUpperCase()
    .trim();
  const key: Priority =
    v === "HIGH" || v === "CRITICAL"
      ? "HIGH"
      : v === "MID" || v === "MEDIUM" || v === "MED"
        ? "MID"
        : "LOW";
  const styles = PRIORITY_STYLES[key];
  const label = key === "MID" ? "MID" : key;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      <Flag
        size={14}
        className={styles.icon}
        fill="currentColor"
        strokeWidth={2}
      />
      {label}
    </span>
  );
}

interface ApprovalStatusBadgeProps {
  status: ApprovalStatus | string;
  className?: string;
}

export function ApprovalStatusBadge({
  status,
  className = "",
}: ApprovalStatusBadgeProps) {
  const v = String(status || "")
    .toUpperCase()
    .trim();
  const key: ApprovalStatus =
    v === "APPROVED"
      ? "APPROVED"
      : v === "DECLINED" || v === "REJECTED"
        ? "DECLINED"
        : "PENDING";
  const styles = APPROVAL_STATUS_STYLES[key];

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold uppercase ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      {key}
    </span>
  );
}

export type BadgeType = "status" | "priority" | "approval";

interface BadgeProps {
  type: BadgeType;
  value: TaskStatus | Priority | ApprovalStatus | string;
  className?: string;
}

export function Badge({ type, value, className = "" }: BadgeProps) {
  if (type === "status") {
    return <StatusBadge status={value as TaskStatus} className={className} />;
  }
  if (type === "priority") {
    return <PriorityBadge priority={value as Priority} className={className} />;
  }
  if (type === "approval") {
    return (
      <ApprovalStatusBadge
        status={value as ApprovalStatus}
        className={className}
      />
    );
  }
  return null;
}

export function getStatusStyles(status: TaskStatus | string) {
  return TASK_STATUS_STYLES[normalizeTaskStatus(status)];
}

export function getPriorityStyles(priority: Priority | string) {
  const v = String(priority || "")
    .toUpperCase()
    .trim();
  const key: Priority =
    v === "HIGH" || v === "CRITICAL"
      ? "HIGH"
      : v === "MID" || v === "MEDIUM" || v === "MED"
        ? "MID"
        : "LOW";
  return PRIORITY_STYLES[key];
}

export function getApprovalStatusStyles(status: ApprovalStatus | string) {
  const v = String(status || "")
    .toUpperCase()
    .trim();
  const key: ApprovalStatus =
    v === "APPROVED"
      ? "APPROVED"
      : v === "DECLINED" || v === "REJECTED"
        ? "DECLINED"
        : "PENDING";
  return APPROVAL_STATUS_STYLES[key];
}

export function formatStatusLabel(status: TaskStatus | string): string {
  return taskStatusLabel(normalizeTaskStatus(status));
}

export function formatPriorityLabel(priority: Priority): string {
  return priority === "MID" ? "MID" : priority;
}

export function formatApprovalStatusLabel(status: ApprovalStatus): string {
  return status;
}

export default {
  StatusBadge,
  PriorityBadge,
  ApprovalStatusBadge,
  Badge,
  getStatusStyles,
  getPriorityStyles,
  getApprovalStatusStyles,
  formatStatusLabel,
  formatPriorityLabel,
  formatApprovalStatusLabel,
};
