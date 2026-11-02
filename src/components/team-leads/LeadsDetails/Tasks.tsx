"use client";

import React, { useState, useEffect, useCallback, useMemo, JSX } from "react";
import { ChevronDown, ChevronRight, Calendar, Loader2 } from "lucide-react";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import toast from "react-hot-toast";
import CustomTable, { Column } from "@/components/common/CustomTable2";
import { StatusBadge, PriorityBadge } from "@/components/common/StatusBadge";

type ViewType =
  | "details"
  | "profile"
  | "team"
  | "performance"
  | "workspaces"
  | "tasks";
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface Task {
  id: string;
  task: string;
  status: "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
  type: string;
  priority: "LOW" | "MID" | "HIGH";
  deadline: string;
}

interface TasksProps {
  assigneeID: string;
  userName?: string;
  onClose: () => void;
  setCurrentView: SetCurrentView;
}

const Tasks: React.FC<TasksProps> = ({ assigneeID, userName }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<"all" | "week" | "month" | "year">(
    "all",
  );
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage: number = 10;

  const [expanded, setExpanded] = useState<
    Record<"overdue" | "inProgress" | "completed" | "todo", boolean>
  >({
    overdue: true,
    inProgress: true,
    completed: true,
    todo: true,
  });

  const now = new Date();

  const fetchTasks = useCallback(async (): Promise<void> => {
    if (!assigneeID) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await getTasksAction({ pageSize: 100 });

      const isSuccessful = result?.success;
      const rawData = result?.data;

      if (isSuccessful && Array.isArray(rawData)) {
        const filtered = rawData.filter((t: any) => {
          const isProject = !!t.projectId || t.taskType === "PROJECT";
          if (isProject) {
            return (
              Array.isArray(t.assignees) &&
              t.assignees.some(
                (a: any) =>
                  String(a.userId) === String(assigneeID) ||
                  String(a.id) === String(assigneeID),
              )
            );
          } else {
            return String(t.createdBy) === String(assigneeID);
          }
        });

        const mappedTasks: Task[] = filtered.map((t: any) => {
          let status: Task["status"] = "TO_DO";
          if (t.isCompleted) {
            status = "COMPLETED";
          } else if (t.taskStatus === "IN_PROGRESS") {
            status = "IN_PROGRESS";
          } else {
            const currentDate = new Date();
            const deadlineDate = new Date(t.deadline || new Date());
            const today = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              currentDate.getDate(),
            );
            if (deadlineDate < today) {
              status = "OVERDUE";
            }
          }

          let priority: Task["priority"] = "LOW";
          if (t.taskPriority === "CRITICAL" || t.taskPriority === "HIGH") {
            priority = "HIGH";
          } else if (t.taskPriority === "MEDIUM" || t.taskPriority === "MID") {
            priority = "MID";
          }

          return {
            id: t.id,
            task: t.title || "Untitled Task",
            status,
            type: t.projectId ? "PROJECT" : "PERSONAL",
            priority,
            deadline: t.deadline || new Date().toISOString(),
          };
        });

        setTasks(mappedTasks);
      } else {
        setTasks([]);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("An error occurred while fetching tasks");
    } finally {
      setLoading(false);
    }
  }, [assigneeID]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const filteredData = useMemo<Task[]>(() => {
    if (filter === "all") return tasks;
    const limitDate = new Date();
    if (filter === "week") limitDate.setDate(now.getDate() - 7);
    else if (filter === "month") limitDate.setMonth(now.getMonth() - 1);
    else if (filter === "year") limitDate.setFullYear(now.getFullYear() - 1);

    return tasks.filter((task) => new Date(task.deadline) >= limitDate);
  }, [tasks, filter, now]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo<Task[]>(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const renderDeadlineContent = (task: Task): JSX.Element => {
    const deadlineDate = new Date(task.deadline);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(
      deadlineDate.getFullYear(),
      deadlineDate.getMonth(),
      deadlineDate.getDate(),
    );
    const diffDays = Math.ceil(
      (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (task.status === "COMPLETED") {
      return (
        <span className="text-sm font-medium text-green-600">Finished</span>
      );
    }
    if (diffDays < 0) {
      return (
        <span className="text-sm font-bold text-red-600">
          {Math.abs(diffDays)} Days Overdue!
        </span>
      );
    }
    return (
      <span className="text-sm font-medium text-[var(--pt-text)]">
        {deadlineDate.toLocaleDateString("en-GB")}
      </span>
    );
  };

  const columns: Column<Task>[] = [
    {
      key: "task",
      header: "Task Title",
      render: (_value: unknown, task: Task): JSX.Element => (
        <span className="text-sm font-bold text-[var(--pt-text)]">
          {task.task}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (_value: unknown, task: Task): JSX.Element => (
        <StatusBadge status={task.status} />
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (_value: unknown, task: Task): JSX.Element => (
        <span className="text-sm font-semibold uppercase text-[var(--pt-text)]">
          {task.type}
        </span>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      render: (_value: unknown, task: Task): JSX.Element => (
        <PriorityBadge priority={task.priority} />
      ),
    },
    {
      key: "deadline",
      header: "Deadline",
      render: (_value: unknown, task: Task): JSX.Element =>
        renderDeadlineContent(task),
    },
  ];

  const renderSection = (
    sectionTasks: Task[],
    title: string,
    key: keyof typeof expanded,
  ): JSX.Element => {
    return (
      <div className="mb-6 overflow-hidden rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-4 py-3">
          <button
            type="button"
            onClick={() =>
              setExpanded((prev) => ({ ...prev, [key]: !prev[key] }))
            }
            className="flex items-center gap-2 text-sm font-bold text-[var(--pt-text)] outline-none"
          >
            {expanded[key] ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
            <div
              className={`h-4 w-1 rounded-full ${
                key === "overdue" ? "bg-red-500" : "bg-[var(--pt-accent)]"
              }`}
            />
            {title} ({sectionTasks.length})
          </button>
        </div>
        {expanded[key] && (
          <CustomTable<Task>
            data={sectionTasks}
            columns={columns}
            rowKey={(task: Task): string => task.id}
            loading={false}
            emptyMessage={`No tasks in ${title.toLowerCase()}`}
          />
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-20">
        <Loader2 className="animate-spin text-[var(--pt-accent)]" size={32} />
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
          Loading Assignments...
        </p>
      </div>
    );
  }

  const overdue = paginatedData.filter((t) => t.status === "OVERDUE");
  const inProgress = paginatedData.filter((t) => t.status === "IN_PROGRESS");
  const completed = paginatedData.filter((t) => t.status === "COMPLETED");
  const todo = paginatedData.filter((t) => t.status === "TO_DO");

  return (
    <div className="p-4" onClick={() => setIsFilterOpen(false)}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--pt-text)]">
            Tasks Overview
          </h2>
          <p className="text-xs font-medium text-[var(--pt-muted)]">
            Showing {paginatedData.length} of {filteredData.length} tasks
          </p>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={(e: React.MouseEvent<HTMLButtonElement>): void => {
              e.stopPropagation();
              setIsFilterOpen(!isFilterOpen);
            }}
            className="flex items-center gap-2 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2 text-sm font-semibold text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            <Calendar size={16} />
            {filter === "all"
              ? "All Time"
              : `This ${filter.charAt(0).toUpperCase() + filter.slice(1)}`}
            <ChevronDown size={14} />
          </button>
          {isFilterOpen && (
            <div className="absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xl">
              {(["all", "week", "month", "year"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setFilter(f);
                    setIsFilterOpen(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm capitalize text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-accent-soft)]"
                >
                  {f === "all" ? "All Time" : `This ${f}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {renderSection(overdue, "Tasks Overdue", "overdue")}
        {renderSection(inProgress, "Tasks In Progress", "inProgress")}
        {renderSection(todo, "Tasks To-Do", "todo")}
        {renderSection(completed, "Tasks Completed", "completed")}
      </div>
    </div>
  );
};

export default Tasks;
