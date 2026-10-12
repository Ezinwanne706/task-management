"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import Image from "next/image";
import {
  Plus,
  ListFilter,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { useUser } from "@/context/UserContext";
import CreateNewTask from "@/components/common/CreateNewTask";
import TaskSidebar from "@/components/my-tasks/TaskSideBar";
import TaskTable from "@/components/my-tasks/TaskTable";
import DeleteModal from "@/components/common/DeleteModal";
import { Task } from "@/utils/types";
import {
  createTaskAction,
  CreateTaskPayload,
} from "@/actions/tasks/createTask";
import { deleteTaskAction } from "@/actions/tasks/deleteTask";
import { updateTaskAction } from "@/actions/tasks/updateTask";
import { updateTaskStatusAction } from "@/actions/tasks/updateTaskStatus";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getUsersAction, User } from "@/actions/users/getAllUsers";

function isTaskCompleted(task: {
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

function normalizeTaskFromApi(t: any): Task {
  const statusRaw = t.taskStatus;
  const completedFlag = t.isCompleted === true;
  let taskStatus = statusRaw;

  if (completedFlag) {
    taskStatus = "COMPLETED";
  } else if (statusRaw == null || statusRaw === "") {
    taskStatus = "TO_DO";
  }

  return {
    ...t,
    taskStatus,
    isCompleted: completedFlag || taskStatus === "COMPLETED",
  };
}

type StatusOverride = {
  taskStatus: string;
  isCompleted: boolean;
  overdue?: boolean;
};

export default function MyTasksPage() {
  const { showToast } = useToast();
  const { realUser, isLoading: authLoading } = useUser();
  const ITEMS_PER_PAGE = 10;

  const statusOverridesRef = useRef<Record<string, StatusOverride>>({});

  const [verifiedUserId, setVerifiedUserId] = useState<string | undefined>(
    undefined,
  );
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);
  const [taskType, setTaskType] = useState<"all" | "personal" | "project">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [taskStatus, setTaskStatus] = useState("");
  const [taskPriority, setTaskPriority] = useState("");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
  const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function verifyAndLoadUsers() {
      const contextId = realUser?.userId;
      const userRes = await getUsersAction({ pageSize: 100 });
      if (userRes.success) setSystemUsers(userRes.data);
      if (contextId) setVerifiedUserId(contextId);
    }
    if (!authLoading) verifyAndLoadUsers();
  }, [realUser, authLoading]);

  const fetchTasks = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!verifiedUserId) return;
      const silent = opts?.silent ?? false;

      try {
        if (!silent) setIsLoading(true);

        const params: Record<string, string | number> = { pageSize: 100 };
        if (searchQuery) params.search = searchQuery;
        if (taskStatus) params.taskStatus = taskStatus;
        if (taskPriority) params.taskPriority = taskPriority;
        if (taskType === "personal") {
          params.taskType = "PERSONAL";
        } else if (taskType === "project") {
          params.taskType = "PROJECT";
          params.assigneeId = verifiedUserId;
        }

        const result = await getTasksAction(params);
        if (result.success) {
          const rawTasks = result.data?.tasks || result.data || [];
          const normalizedTasks = (Array.isArray(rawTasks) ? rawTasks : []).map(
            normalizeTaskFromApi,
          );

          const finalFiltered = normalizedTasks.filter((t: any) => {
            const isMeAssignee = t.assigneeIds?.includes(verifiedUserId);
            const isMeCreator = t.createdBy === verifiedUserId;
            if (taskType === "personal")
              return isMeCreator && t.taskType === "PERSONAL";
            if (taskType === "project")
              return isMeAssignee && t.taskType === "PROJECT";
            return (
              (t.taskType === "PERSONAL" && isMeCreator) ||
              (t.taskType === "PROJECT" && isMeAssignee)
            );
          });

          const merged = finalFiltered.map((t: any) => {
            const override = statusOverridesRef.current[t.id];
            if (!override) return t;

            const apiAgrees =
              isTaskCompleted(t) === override.isCompleted &&
              String(t.taskStatus || "").toUpperCase() ===
                String(override.taskStatus).toUpperCase();

            if (apiAgrees) {
              delete statusOverridesRef.current[t.id];
              return t;
            }

            return {
              ...t,
              taskStatus: override.taskStatus,
              isCompleted: override.isCompleted,
              overdue:
                override.overdue !== undefined ? override.overdue : t.overdue,
            };
          });

          setTasks(merged);
        }
      } catch {
        showToast("Failed to load tasks", "error");
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [verifiedUserId, searchQuery, taskStatus, taskPriority, taskType],
  );

  useEffect(() => {
    const handler = setTimeout(() => fetchTasks({ silent: false }), 400);
    return () => clearTimeout(handler);
  }, [fetchTasks]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, taskStatus, taskPriority, taskType]);

  const hydratedTasks = useMemo(() => {
    return tasks.map((task) => {
      if (task.taskType === "PERSONAL") {
        return {
          ...task,
          resolvedName: realUser?.fullName || "My Task",
        };
      }
      const assigneeId = task.assigneeIds?.[0];
      const match = systemUsers.find((u) => u.id === assigneeId);
      const resolvedName = match
        ? `${match.firstName} ${match.lastName}`
        : "Team Member";
      return { ...task, resolvedName };
    });
  }, [tasks, systemUsers, realUser]);

  const {
    paginatedThisWeek,
    paginatedOthers,
    totalThisWeekCount,
    totalOthersCount,
    totalPages,
  } = useMemo(() => {
    const sortedResults = [...hydratedTasks].sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentBatch = sortedResults.slice(startIndex, endIndex);
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    const weeklyBatch = currentBatch.filter((t) => {
      if (!t.deadline) return false;
      const d = new Date(t.deadline);
      return d >= startOfWeek && d <= endOfWeek;
    });
    const othersBatch = currentBatch.filter(
      (t) => !weeklyBatch.some((w) => w.id === t.id),
    );
    const fullWeekly = sortedResults.filter((t) => {
      if (!t.deadline) return false;
      const d = new Date(t.deadline);
      return d >= startOfWeek && d <= endOfWeek;
    });
    return {
      paginatedThisWeek: weeklyBatch,
      paginatedOthers: othersBatch,
      totalThisWeekCount: fullWeekly.length,
      totalOthersCount: sortedResults.length - fullWeekly.length,
      totalPages: Math.ceil(sortedResults.length / ITEMS_PER_PAGE) || 1,
    };
  }, [hydratedTasks, currentPage]);

  const handleCreateOrUpdateTask = async (data: CreateTaskPayload) => {
    if (!verifiedUserId) return;
    try {
      const isEditing = !!editingTask;
      const isPersonal = data.taskType === "PERSONAL";
      const finalPayload: CreateTaskPayload = {
        ...data,
        taskPriority:
          (data.taskPriority as string) === "MID"
            ? "MEDIUM"
            : data.taskPriority,
        assigneeIds: isPersonal
          ? []
          : data.assigneeIds?.length
            ? data.assigneeIds
            : [verifiedUserId],
        projectId: isPersonal ? null : data.projectId,
        isCompleted: data.taskStatus === "COMPLETED",
      };
      const response =
        isEditing && editingTask.id
          ? await updateTaskAction(editingTask.id, finalPayload)
          : await createTaskAction(finalPayload);
      if (response) {
        showToast(isEditing ? "Task updated" : "Task created", "success");
        await fetchTasks({ silent: true });
        setIsModalOpen(false);
        setEditingTask(null);
      }
    } catch (error: any) {
      showToast(error.message || "Failed to save task", "error");
    }
  };

  const handleDeleteTask = (id: string) => {
    setTaskToDelete(id);
    setIsDeleteModalOpen(true);
    setOpenMenuId(null);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setIsProcessingId(taskToDelete);
    try {
      await deleteTaskAction(taskToDelete);
      delete statusOverridesRef.current[taskToDelete];
      showToast("Task deleted", "success");
      await fetchTasks({ silent: true });
      setIsDeleteModalOpen(false);
    } catch {
      showToast("Failed to delete", "error");
    } finally {
      setIsProcessingId(null);
      setTaskToDelete(null);
    }
  };

  const handleToggleStatus = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const currentlyDone = isTaskCompleted(task);
    const newStatus = currentlyDone ? "TO_DO" : "COMPLETED";
    const newCompleted = newStatus === "COMPLETED";
    const nextOverdue = newCompleted ? false : Boolean(task.overdue);

    statusOverridesRef.current[id] = {
      taskStatus: newStatus,
      isCompleted: newCompleted,
      overdue: nextOverdue,
    };

    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              taskStatus: newStatus as Task["taskStatus"],
              isCompleted: newCompleted,
              overdue: nextOverdue,
            }
          : t,
      ),
    );

    setIsProcessingId(id);
    try {
      await updateTaskStatusAction(id, newStatus);
      showToast(
        newCompleted ? "Task marked complete" : "Task marked to do",
        "success",
      );
    } catch {
      delete statusOverridesRef.current[id];
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                taskStatus: task.taskStatus,
                isCompleted: task.isCompleted,
                overdue: task.overdue,
              }
            : t,
        ),
      );
      showToast("Failed to update status", "error");
    } finally {
      setIsProcessingId(null);
    }
  };

  const tasksCreated = tasks.length;
  const completedCount = tasks.filter((t) => isTaskCompleted(t)).length;
  const overdueCount = tasks.filter(
    (t) => Boolean(t?.overdue) && !isTaskCompleted(t),
  ).length;
  const progressPercentage =
    tasksCreated > 0 ? Math.round((completedCount / tasksCreated) * 100) : 0;

  if (authLoading || (isLoading && !verifiedUserId)) {
    return (
      <div className="flex min-h-[50vh] flex-1 items-center justify-center bg-[var(--pt-bg)]">
        <Loader2 className="h-10 w-10 animate-spin text-[var(--pt-accent)]" />
      </div>
    );
  }

  const progressProps = {
    tasksCreated,
    overdueTasks: overdueCount,
    completedTasks: completedCount,
    progressPercentage,
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[var(--pt-bg)] text-[var(--pt-text)] lg:flex-row">
      <CreateNewTask
        isOpen={isModalOpen}
        taskType={
          (editingTask?.taskType as "PERSONAL" | "PROJECT") || "PERSONAL"
        }
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleCreateOrUpdateTask}
        initialData={editingTask}
        currentUserId={verifiedUserId}
      />
      <DeleteModal
        isOpen={isDeleteModalOpen}
        title="Delete Task?"
        description="This action cannot be undone. This will permanently remove the task from your list."
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteTask}
        isDeleting={!!isProcessingId}
        confirmText="Delete"
        cancelText="Cancel"
        isDangerous
      />

      {/* Main column */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col lg:h-screen lg:overflow-y-auto">
        <header className="w-full shrink-0 px-3 pt-4 pb-3 sm:px-6 sm:pt-6 sm:pb-4 md:px-8 xl:px-12">
          <div className="w-full space-y-4 sm:space-y-6">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Image
                src="/Group.svg"
                alt="Logo"
                width={28}
                height={28}
                className="h-7 w-7 sm:h-8 sm:w-8"
              />
              <h1 className="text-xl font-bold tracking-tight text-[var(--pt-text)] sm:text-2xl md:text-[28px]">
                My Tasks
              </h1>
            </div>

            {/* Tabs + actions: stack on mobile */}
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex items-center justify-between gap-2">
                <nav className="-mx-1 flex flex-1 gap-1 overflow-x-auto border-b border-[var(--pt-border)] px-1 sm:gap-4 md:gap-6">
                  {(["all", "personal", "project"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setTaskType(type);
                        setCurrentPage(1);
                      }}
                      className={`shrink-0 border-b-2 px-2 pb-2.5 text-xs font-bold capitalize transition-all sm:px-1 sm:text-sm ${
                        taskType === type
                          ? "border-[var(--pt-accent)] text-[var(--pt-accent)]"
                          : "border-transparent text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="relative flex flex-wrap items-center gap-2 sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border bg-[var(--pt-surface)] px-3 py-2.5 text-xs font-bold shadow-sm transition-all sm:flex-none sm:px-4 sm:text-sm ${
                    isFilterDropdownOpen
                      ? "border-[var(--pt-accent)] ring-2 ring-[var(--pt-accent-soft)]"
                      : "border-[var(--pt-border)]"
                  } text-[var(--pt-text)]`}
                >
                  <ListFilter size={18} className="text-[var(--pt-muted)]" />
                  <span>Filter</span>
                </button>

                {isFilterDropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-[110] bg-black/30 sm:hidden"
                      onClick={() => setIsFilterDropdownOpen(false)}
                      aria-hidden
                    />
                    <div className="fixed inset-x-3 top-[30%] z-[120] max-h-[70vh] overflow-y-auto rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:max-h-none sm:w-72">
                      <div className="space-y-4">
                        <div className="relative">
                          <Search
                            className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--pt-muted)]"
                            size={16}
                          />
                          <input
                            type="text"
                            placeholder="Search by name..."
                            className="w-full rounded-xl border-none bg-[var(--pt-surface-hover)] py-2.5 pr-4 pl-10 text-sm text-[var(--pt-text)] outline-none placeholder:text-[var(--pt-muted)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                          />
                        </div>
                        <div className="space-y-3">
                          <div className="flex flex-col gap-1">
                            <span className="ml-1 text-[10px] font-bold text-[var(--pt-muted)] uppercase">
                              Status
                            </span>
                            <select
                              className="w-full rounded-xl border-none bg-[var(--pt-surface-hover)] p-2.5 text-xs font-bold text-[var(--pt-text)] outline-none"
                              value={taskStatus}
                              onChange={(e) => setTaskStatus(e.target.value)}
                            >
                              <option value="">Status</option>
                              <option value="TO_DO">To Do</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="COMPLETED">Completed</option>
                            </select>
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="ml-1 text-[10px] font-bold text-[var(--pt-muted)] uppercase">
                              Priority
                            </span>
                            <select
                              className="w-full rounded-xl border-none bg-[var(--pt-surface-hover)] p-2.5 text-xs font-bold text-[var(--pt-text)] outline-none"
                              value={taskPriority}
                              onChange={(e) => setTaskPriority(e.target.value)}
                            >
                              <option value="">Priority</option>
                              <option value="LOW">Low</option>
                              <option value="MEDIUM">Medium</option>
                              <option value="HIGH">High</option>
                            </select>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setTaskStatus("");
                            setTaskPriority("");
                          }}
                          className="w-full rounded-xl py-2 text-xs font-bold text-red-500 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                        >
                          Reset All
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setIsModalOpen(true);
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-3 py-2.5 text-xs font-bold text-[var(--pt-btn-primary-text)] transition-colors hover:bg-[var(--pt-btn-primary-hover)] sm:flex-none sm:px-4 sm:text-sm"
                >
                  <Plus size={16} /> New Task
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="w-full flex-1 px-3 py-4 sm:px-6 sm:py-6 md:px-8 xl:px-12">
          {isLoading && tasks.length === 0 ? (
            <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-16 sm:py-20">
              <Loader2 className="mb-4 h-10 w-10 animate-spin text-[var(--pt-accent)]" />
              <p className="font-medium text-[var(--pt-muted)]">
                Loading tasks...
              </p>
            </div>
          ) : hydratedTasks.length > 0 ? (
            <div className="w-full space-y-4 sm:space-y-6">
              <div className="w-full overflow-x-auto">
                <TaskTable
                  title="This Week's To-Do"
                  count={totalThisWeekCount}
                  tasks={paginatedThisWeek}
                  isExpanded={thisWeeksExpanded}
                  onToggleExpansion={() =>
                    setThisWeeksExpanded(!thisWeeksExpanded)
                  }
                  onToggleCompleted={handleToggleStatus}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setIsModalOpen(true);
                  }}
                  onDeleteTask={handleDeleteTask}
                  openMenuId={openMenuId}
                  onToggleMenu={setOpenMenuId}
                  isProcessingId={isProcessingId}
                  icon="/Rectangle 1896-2.svg"
                />
              </div>
              <div className="w-full overflow-x-auto">
                <TaskTable
                  title="Other Tasks"
                  count={totalOthersCount}
                  tasks={paginatedOthers}
                  isExpanded={otherTasksExpanded}
                  onToggleExpansion={() =>
                    setOtherTasksExpanded(!otherTasksExpanded)
                  }
                  onToggleCompleted={handleToggleStatus}
                  onEditTask={(task) => {
                    setEditingTask(task);
                    setIsModalOpen(true);
                  }}
                  onDeleteTask={handleDeleteTask}
                  openMenuId={openMenuId}
                  onToggleMenu={setOpenMenuId}
                  isProcessingId={isProcessingId}
                  icon="/Rectangle 1896.svg"
                />
              </div>

              {totalPages > 1 && (
                <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-3 border-t border-[var(--pt-border)] py-4 sm:mt-10 sm:gap-6">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 transition-colors hover:bg-[var(--pt-surface-hover)] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--pt-text)]">
                      Page {currentPage}
                    </span>
                    <span className="text-sm text-[var(--pt-muted)]">
                      of {totalPages}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 transition-colors hover:bg-[var(--pt-surface-hover)] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-12 sm:py-20">
              <Image
                src="/not-found.svg"
                alt="No tasks"
                width={200}
                height={200}
                className="h-auto w-40 sm:w-56 md:w-70"
              />
              <h3 className="mt-4 text-center text-lg font-bold text-[var(--pt-text)] sm:text-xl">
                You don&apos;t have any tasks yet
              </h3>
              <p className="mt-1 text-center text-sm text-[var(--pt-muted)]">
                Your tasks will appear here once you create them
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setIsModalOpen(true);
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--pt-btn-primary)] px-5 py-3 text-sm font-bold text-[var(--pt-btn-primary-text)] shadow-lg transition-all hover:bg-[var(--pt-btn-primary-hover)] active:scale-95"
              >
                <Plus size={18} /> Create Task
              </button>
            </div>
          )}

          {/* Progress summary on mobile / tablet (sidebar is desktop-only) */}
          <div className="mt-6 overflow-hidden rounded-xl border border-[var(--pt-border)] lg:hidden">
            <TaskSidebar {...progressProps} />
          </div>
        </main>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden h-screen w-72 shrink-0 overflow-y-auto border-l border-[var(--pt-border)] bg-[var(--pt-surface)] lg:block xl:w-80 2xl:w-96">
        <TaskSidebar {...progressProps} />
      </aside>
    </div>
  );
}
