"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Trash2,
  MoreVertical,
  Loader2,
} from "lucide-react";
import { Task } from "@/utils/types";
import { isAfter, startOfDay } from "date-fns";
import CustomTable, { Column } from "@/components/common/CustomTable2";
import { StatusBadge, PriorityBadge } from "@/components/common/StatusBadge";

interface TableProps {
  title: string;
  tasks: Task[];
  count?: number;
  isExpanded: boolean;
  onToggleExpansion: () => void;
  openMenuId: string | null;
  onToggleMenu: (id: string | null) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleCompleted: (id: string) => void;
  isProcessingId: string | null;
  icon?: string;
  iconSize?: number;
  accentColor?: string;
}

const formatEnum = (str: string) =>
  str
    ?.replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());

/** API often returns taskStatus: null — honor isCompleted too */
function isTaskDone(task: {
  taskStatus?: string | null;
  isCompleted?: boolean;
}): boolean {
  if (task.isCompleted === true) return true;
  return (
    String(task.taskStatus || "")
      .toUpperCase()
      .trim() === "COMPLETED"
  );
}

function resolveBaseStatus(task: {
  taskStatus?: string | null;
  isCompleted?: boolean;
}): string {
  if (isTaskDone(task)) return "COMPLETED";
  const s = String(task.taskStatus || "")
    .toUpperCase()
    .trim();
  if (s === "IN_PROGRESS" || s === "OVERDUE" || s === "TO_DO") return s;
  return "TO_DO";
}

const mapStatusToDisplay = (status: string) => {
  switch (status) {
    case "TO_DO":
      return "TO_DO";
    case "IN_PROGRESS":
      return "IN_PROGRESS";
    case "COMPLETED":
      return "COMPLETED";
    case "OVERDUE":
      return "OVERDUE";
    default:
      return "TO_DO";
  }
};

const mapPriorityToDisplay = (priority: string) => {
  switch (priority) {
    case "HIGH":
      return "HIGH";
    case "MEDIUM":
    case "MID":
      return "MID";
    case "LOW":
      return "LOW";
    default:
      return "LOW";
  }
};

interface ProcessedTask extends Task {
  effectiveStatus: string;
  isOverdue: boolean;
}

export default function Table({
  title,
  tasks,
  count,
  isExpanded,
  onToggleExpansion,
  openMenuId,
  onToggleMenu,
  onEditTask,
  onDeleteTask,
  onToggleCompleted,
  isProcessingId,
  icon,
  iconSize = 6,
}: Readonly<TableProps>) {
  const [dropPos, setDropPos] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        openMenuId &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        onToggleMenu(null);
      }
    };

    if (openMenuId) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openMenuId, onToggleMenu]);

  if (tasks.length === 0) return null;

  const renderDueDate = (task: ProcessedTask, isOverdue: boolean) => {
    if (!task.deadline)
      return <span className="text-[var(--pt-muted)]">No date</span>;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.deadline);
    due.setHours(0, 0, 0, 0);
    const isToday = due.getTime() === today.getTime();

    if (!isTaskDone(task) && isToday) {
      return (
        <div className="flex items-center gap-1">
          <span className="whitespace-nowrap font-bold text-red-500">
            Today
          </span>
          <Image src="/Clock Circle.svg" alt="clock" width={16} height={16} />
        </div>
      );
    }

    return (
      <span
        className={`${
          isOverdue
            ? "font-bold text-red-600"
            : "font-medium text-[var(--pt-muted)]"
        } whitespace-nowrap`}
      >
        {due.toLocaleDateString("en-GB")}
      </span>
    );
  };

  const processedTasks: ProcessedTask[] = tasks.map((task) => {
    let effectiveStatus = resolveBaseStatus(task);
    let isOverdue = false;

    if (!isTaskDone(task) && task.deadline) {
      const today = startOfDay(new Date());
      const deadlineDate = startOfDay(new Date(task.deadline));
      if (isAfter(today, deadlineDate)) {
        effectiveStatus = "OVERDUE";
        isOverdue = true;
      }
    }

    return { ...task, effectiveStatus, isOverdue };
  });

  const columns: Column<ProcessedTask>[] = [
    {
      key: "checkbox",
      header: "",
      cellClassName: "w-12",
      render: (_value, row) => {
        const isCompleted = isTaskDone(row);
        const isProcessing = isProcessingId === row.id;
        return (
          <div className="flex min-h-5 items-center justify-center">
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin text-[var(--pt-accent)]" />
            ) : (
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={() => row.id && onToggleCompleted(row.id)}
                className="h-5 w-5 cursor-pointer rounded border-[var(--pt-border)] text-[var(--pt-accent)] disabled:opacity-50"
              />
            )}
          </div>
        );
      },
    },
    {
      key: "title",
      header: "Task Title",
      render: (_value, row) => {
        const isCompleted = isTaskDone(row);
        return (
          <span
            className={`text-sm font-semibold ${
              isCompleted
                ? "text-[var(--pt-muted)] line-through"
                : "text-[var(--pt-text)]"
            }`}
          >
            {row.title}
          </span>
        );
      },
    },
    {
      key: "effectiveStatus",
      header: "Status",
      cellClassName: "w-40",
      render: (_value, row) => (
        <StatusBadge status={mapStatusToDisplay(row.effectiveStatus) as any} />
      ),
    },
    {
      key: "taskType",
      header: "Type",
      cellClassName: "hidden md:table-cell w-32",
      render: (_value, row) => (
        <span className="text-sm text-[var(--pt-muted)]">
          {formatEnum(row.taskType)}
        </span>
      ),
    },
    {
      key: "taskPriority",
      header: "Priority",
      cellClassName: "hidden md:table-cell w-36",
      render: (_value, row) => (
        <PriorityBadge
          priority={mapPriorityToDisplay(row.taskPriority) as any}
        />
      ),
    },
    {
      key: "deadline",
      header: "Deadline",
      cellClassName: "w-40",
      render: (_value, row) => renderDueDate(row, row.isOverdue),
    },
    {
      key: "options",
      header: "Options",
      cellClassName: "text-right w-20",
      render: (_value, row) => (
        <button
          type="button"
          disabled={isProcessingId === row.id}
          onClick={(e) => {
            e.stopPropagation();
            const r = (
              e.currentTarget as HTMLButtonElement
            ).getBoundingClientRect();
            setDropPos({
              top: r.bottom + window.scrollY,
              left: r.left - 100,
            });
            onToggleMenu(openMenuId === row.id ? null : (row.id ?? null));
          }}
          className="rounded-lg p-2 transition-colors hover:bg-[var(--pt-surface-hover)] disabled:opacity-50"
        >
          <MoreVertical className="h-4 w-4 rounded-sm border border-[var(--pt-border)]" />
        </button>
      ),
    },
  ];

  return (
    <div className="mb-8 space-y-0 overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm">
      <div className="flex items-center justify-between border-b border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-6 py-3">
        <button
          type="button"
          onClick={onToggleExpansion}
          className="flex items-center gap-2 text-sm font-bold text-[var(--pt-text)]"
        >
          {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          {icon && (
            <Image
              src={icon}
              alt="section-icon"
              width={iconSize}
              height={iconSize}
            />
          )}
          <span className="flex items-center gap-2">
            {title}
            <span className="rounded-full border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--pt-accent)]">
              {count ?? tasks.length}
            </span>
          </span>
        </button>
      </div>

      {isExpanded && (
        <CustomTable
          data={processedTasks}
          columns={columns}
          rowKey={(row) => row.id || ""}
          emptyMessage="No tasks found"
        />
      )}

      {openMenuId &&
        processedTasks.some((t) => t.id === openMenuId) &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "absolute",
              top: dropPos.top + 5,
              left: dropPos.left,
              zIndex: 1000,
            }}
            className="flex w-32 flex-col rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2 shadow-xl"
          >
            <button
              type="button"
              onClick={() => {
                const t = processedTasks.find((x) => x.id === openMenuId);
                if (t) onEditTask(t);
                onToggleMenu(null);
              }}
              className="flex w-full items-center gap-2 border-b border-[var(--pt-border)] px-4 py-2.5 text-left text-sm text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteTask(openMenuId);
                onToggleMenu(null);
              }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
