"use client";

import React from "react";
import { Flag } from "lucide-react";

export type TaskStatus = "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
export type Priority = "LOW" | "MID" | "HIGH";
export type ApprovalStatus = "PENDING" | "APPROVED" | "DECLINED";

// Task Status Badge Styles - Using exact design colors
const TASK_STATUS_STYLES: Record<TaskStatus, { bg: string; text: string; border: string }> = {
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

// Priority Badge Styles with Flag Icon - Using exact design colors
const PRIORITY_STYLES: Record<Priority, { bg: string; text: string; border: string; icon: string }> = {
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

// Approval Status Badge Styles
const APPROVAL_STATUS_STYLES: Record<ApprovalStatus, { bg: string; text: string; border: string }> = {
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

// ✅ Task Status Badge Component
interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const styles = TASK_STATUS_STYLES[status];
  const label = status.replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      {label}
    </span>
  );
}

// ✅ Priority Badge Component - WITH SHADED FLAG
interface PriorityBadgeProps {
  priority: Priority;
  className?: string;
}

export function PriorityBadge({ priority, className = "" }: PriorityBadgeProps) {
  const styles = PRIORITY_STYLES[priority];
  const label = priority === "MID" ? "Mid" : priority;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      {/* ✅ SHADED FLAG - fill="currentColor" ensures consistent solid appearance */}
      <Flag size={14} className={styles.icon} fill="currentColor" strokeWidth={2} />
      {label}
    </span>
  );
}

// ✅ Approval Status Badge Component
interface ApprovalStatusBadgeProps {
  status: ApprovalStatus;
  className?: string;
}

export function ApprovalStatusBadge({ status, className = "" }: ApprovalStatusBadgeProps) {
  const styles = APPROVAL_STATUS_STYLES[status];
  const label = status.replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${styles.bg} ${styles.text} ${styles.border} ${className}`}
    >
      {label}
    </span>
  );
}

// ✅ Combined Badge Component (accepts any badge type)
export type BadgeType = "status" | "priority" | "approval";

interface BadgeProps {
  type: BadgeType;
  value: TaskStatus | Priority | ApprovalStatus;
  className?: string;
}

export function Badge({ type, value, className = "" }: BadgeProps) {
  if (type === "status") {
    return <StatusBadge status={value as TaskStatus} className={className} />;
  } else if (type === "priority") {
    return <PriorityBadge priority={value as Priority} className={className} />;
  } else if (type === "approval") {
    return <ApprovalStatusBadge status={value as ApprovalStatus} className={className} />;
  }
  return null;
}

// ✅ Utility functions for getting styles
export function getStatusStyles(status: TaskStatus) {
  return TASK_STATUS_STYLES[status];
}

export function getPriorityStyles(priority: Priority) {
  return PRIORITY_STYLES[priority];
}

export function getApprovalStatusStyles(status: ApprovalStatus) {
  return APPROVAL_STATUS_STYLES[status];
}

// ✅ Format label helpers
export function formatStatusLabel(status: TaskStatus): string {
  return status.replace(/_/g, " ");
}

export function formatPriorityLabel(priority: Priority): string {
  return priority === "MID" ? "Mid" : priority;
}

export function formatApprovalStatusLabel(status: ApprovalStatus): string {
  return status.replace(/_/g, " ");
}

// ✅ Default export for convenience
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