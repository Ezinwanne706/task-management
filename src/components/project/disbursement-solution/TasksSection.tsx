"use client";

import { useState, useEffect, useCallback, useMemo, JSX } from "react";
import {
  ListTodo,
  Plus,
  MoreVertical,
  Flag,
  Trash2,
  Edit2,
  Search,
  Loader2,
  User as UserIcon,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { isAfter, startOfDay } from "date-fns";

import CreateNewTask from "@/components/common/CreateNewTask";
import CustomTable, { Column } from "@/components/common/CustomTable2";
import { StatusBadge } from "@/components/common/StatusBadge";
import DeleteModal from "@/components/common/DeleteModal";

import {
  createTaskAction,
  CreateTaskPayload,
} from "@/actions/tasks/createTask";
import { deleteTaskAction } from "@/actions/tasks/deleteTask";
import { updateTaskAction } from "@/actions/tasks/updateTask";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { assignTaskAction } from "@/actions/tasks/assignTask";
import { getMembers } from "@/actions/members/getMembers";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { getTasksByUserAction } from "@/actions/tasks/getUserTasks";
import { useUser } from "@/context/UserContext";

function getCreatorName(
  createdById: string | undefined,
  systemUsers: User[],
): string {
  if (!createdById) return "Unknown";
  const user = systemUsers.find((u) => u.id === createdById);
  if (user) {
    return `${user.firstName || ""} ${user.lastName || ""}`.trim();
  }
  return "Unknown";
}

function mapStatus(
  status: string,
): "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE" {
  const statusMap: Record<
    string,
    "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE"
  > = {
    "to-do": "TO_DO",
    TO_DO: "TO_DO",
    TODO: "TO_DO",
    "in-progress": "IN_PROGRESS",
    IN_PROGRESS: "IN_PROGRESS",
    inprogress: "IN_PROGRESS",
    completed: "COMPLETED",
    COMPLETED: "COMPLETED",
    done: "COMPLETED",
    DONE: "COMPLETED",
    overdue: "OVERDUE",
    OVERDUE: "OVERDUE",
  };
  const normalized = (status || "TO_DO")
    .toString()
    .toLowerCase()
    .replace("_", "-");
  return (
    statusMap[normalized] ||
    statusMap[(status || "TO_DO").toString().toUpperCase()] ||
    "TO_DO"
  );
}

function mapPriority(priority: string): "LOW" | "MID" | "HIGH" {
  const priorityMap: Record<string, "LOW" | "MID" | "HIGH"> = {
    low: "LOW",
    LOW: "LOW",
    mid: "MID",
    MID: "MID",
    medium: "MID",
    MEDIUM: "MID",
    high: "HIGH",
    HIGH: "HIGH",
    critical: "HIGH",
    CRITICAL: "HIGH",
  };
  return (
    priorityMap[(priority || "LOW").toString().toLowerCase()] ||
    priorityMap[(priority || "LOW").toString().toUpperCase()] ||
    "LOW"
  );
}

export default function TasksSection({ projectId }: { projectId: string }) {
  const { showToast } = useToast();
  const { realUser } = useUser();

  const [tasks, setTasks] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openOptionsId, setOpenOptionsId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlyMyTasks, setShowOnlyMyTasks] = useState(false);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const currentUserId = realUser?.userId;

  const loadData = useCallback(
    async (isSilent = false) => {
      if (!projectId || !currentUserId) return;
      if (!isSilent) setIsLoading(true);
      try {
        const [usersRes, membersRes] = await Promise.all([
          getUsersAction({ pageSize: 100 }),
          getMembers({ projectId: projectId, pageSize: 100 }),
        ]);

        if (usersRes.success) setSystemUsers(usersRes.data);

        let tasksRes: any;
        if (showOnlyMyTasks) {
          tasksRes = await getTasksByUserAction(currentUserId);
        } else {
          tasksRes = await getTasksAction({
            projectId,
            pageSize: 100,
            search: searchQuery,
          });
        }

        if (tasksRes?.status || tasksRes?.success) {
          let taskList = tasksRes.data?.tasks || tasksRes.data || [];
          if (showOnlyMyTasks) {
            taskList = taskList.filter((t: any) => t.projectId === projectId);
          }
          setTasks(taskList);
        }

        if (membersRes?.success) {
          const mappedMembers = (membersRes.data || []).map((m: any) => {
            const userId = m.userId || m.id;
            const userMatch = usersRes.data?.find((u: any) => u.id === userId);
            return {
              id: userId,
              name: userMatch
                ? `${userMatch.firstName} ${userMatch.lastName}`
                : m.user?.firstName || "Member",
            };
          });
          setProjectMembers(mappedMembers);
        }
      } catch (error) {
        console.error("Sync error:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [projectId, showOnlyMyTasks, currentUserId, searchQuery],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const hydratedTasks = useMemo(() => {
    const today = startOfDay(new Date());

    return tasks.map((task) => {
      const assigneeId =
        task.assigneeId ||
        task.userId ||
        task.assigneeIds?.[0] ||
        task.assignees?.[0]?.userId ||
        task.assignees?.[0]?.id;

      let owner = { name: "Unassigned", avatar: null as string | null };
      let displayStatus = task.taskStatus || "TO_DO";

      if (showOnlyMyTasks) {
        owner = { name: "You", avatar: null };
      } else if (assigneeId) {
        const match =
          projectMembers.find((m) => m.id === assigneeId) ||
          systemUsers.find((u) => u.id === assigneeId);
        if (match) {
          owner = {
            name:
              "name" in match
                ? match.name
                : `${match.firstName} ${match.lastName}`,
            avatar: (match as any).avatar || null,
          };
        }
      }

      if (displayStatus !== "COMPLETED" && task.deadline) {
        const taskDeadline = startOfDay(new Date(task.deadline));
        if (isAfter(today, taskDeadline)) {
          displayStatus = "OVERDUE";
        }
      }

      return { ...task, owner, displayStatus };
    });
  }, [tasks, projectMembers, systemUsers, showOnlyMyTasks]);

  const handleFormSubmit = async (data: any) => {
    if (!currentUserId) return;
    try {
      const currentStatus = data.taskStatus || "TO_DO";
      const payload: CreateTaskPayload = {
        title: data.title || data.task,
        description: data.description || " ",
        deadline: data.deadline,
        taskStatus: currentStatus,
        isCompleted: currentStatus === "COMPLETED",
        taskPriority: data.taskPriority || "LOW",
        taskType: "PROJECT",
        projectId: projectId,
      };

      const res: any = editingTask
        ? await updateTaskAction(editingTask.id, payload)
        : await createTaskAction(payload);

      if (res?.success || res?.status) {
        const finalId = res.data?.id || editingTask?.id;
        if (finalId && data.assigneeIds?.length > 0) {
          const assignRes: any = await assignTaskAction(finalId, {
            userIds: data.assigneeIds,
          });
          if (assignRes?.message) {
            showToast(
              assignRes.message,
              assignRes.success ? "success" : "error",
            );
          }
        }

        showToast(
          res?.message ||
            (editingTask
              ? "Task updated successfully"
              : "Task created successfully"),
          "success",
        );

        setIsModalOpen(false);
        setEditingTask(null);
        loadData(true);
      } else {
        showToast(
          res?.message || "Failed to save task. Please try again.",
          "error",
        );
      }
    } catch (e: any) {
      showToast(
        e?.message || "An unexpected error occurred while saving the task",
        "error",
      );
    }
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      const res: any = await deleteTaskAction(taskToDelete);
      if (res?.message || res?.status) {
        showToast(res?.message || "Task deleted successfully", "success");
        loadData(true);
      } else {
        showToast(res?.message || "Failed to delete task", "error");
      }
    } catch (error: any) {
      showToast(
        error?.message || "An error occurred while deleting the task",
        "error",
      );
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
    }
  };

  const getPriorityStyle = (priority: string) => {
    const p = mapPriority(priority);
    switch (p) {
      case "HIGH":
        return "text-[#D92D20] bg-[#FFF1F0] border-[#FEE2E2] dark:text-red-400 dark:bg-red-950/40 dark:border-red-900/60";
      case "MID":
        return "text-[#B54708] bg-[#FFFAEB] border-[#FEF0C7] dark:text-amber-400 dark:bg-amber-950/40 dark:border-amber-900/60";
      case "LOW":
      default:
        return "text-[#027A48] bg-[#ECFDF3] border-[#D1FADF] dark:text-green-400 dark:bg-green-950/40 dark:border-green-900/60";
    }
  };

  const filteredTasks = useMemo(() => {
    return hydratedTasks.filter((task) =>
      task.title?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [hydratedTasks, searchQuery]);

  const columns: Column<any>[] = [
    {
      key: "title",
      header: "Task Title",
      cellClassName: "min-w-[140px]",
      render: (_value: unknown, task: any): JSX.Element => (
        <span className="line-clamp-2 text-sm font-semibold text-[var(--pt-text)]">
          {task.title}
        </span>
      ),
    },
    {
      key: "createdBy",
      header: "Created By",
      cellClassName: "hidden sm:table-cell min-w-[100px]",
      render: (_value: unknown, task: any): JSX.Element => (
        <div className="flex items-center gap-1.5 text-xs text-[var(--pt-muted)]">
          <UserIcon size={12} className="shrink-0 text-[var(--pt-muted)]" />
          <span className="max-w-[100px] truncate font-medium">
            {getCreatorName(task.createdBy, systemUsers)}
          </span>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Owner",
      cellClassName: "min-w-[110px]",
      render: (_value: unknown, task: any): JSX.Element => (
        <div className="flex items-center gap-2">
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--pt-surface)] text-[10px] font-bold ${
              task.owner.name === "Unassigned"
                ? "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
                : "bg-[var(--pt-surface-hover)] text-[var(--pt-text)]"
            }`}
          >
            {task.owner.avatar ? (
              <img src={task.owner.avatar} alt="" />
            ) : (
              task.owner.name?.charAt(0) || "?"
            )}
          </div>
          <span
            className={`truncate text-xs font-medium ${
              task.owner.name === "Unassigned"
                ? "italic text-[var(--pt-muted)]"
                : "text-[var(--pt-text)]"
            }`}
          >
            {task.owner.name}
          </span>
        </div>
      ),
    },
    {
      key: "displayStatus",
      header: "Status",
      cellClassName: "min-w-[110px]",
      render: (_value: unknown, task: any): JSX.Element => (
        <StatusBadge status={mapStatus(task.displayStatus)} />
      ),
    },
    {
      key: "taskPriority",
      header: "Priority",
      cellClassName: "hidden md:table-cell min-w-[90px]",
      render: (_value: unknown, task: any): JSX.Element => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${getPriorityStyle(task.taskPriority)}`}
        >
          <Flag size={10} fill="currentColor" />{" "}
          {mapPriority(task.taskPriority)}
        </span>
      ),
    },
    {
      key: "deadline",
      header: "Deadline",
      cellClassName: "hidden sm:table-cell min-w-[90px]",
      render: (_value: unknown, task: any): JSX.Element => (
        <span className="whitespace-nowrap text-xs font-medium text-[var(--pt-muted)]">
          {task.deadline
            ? new Date(task.deadline).toLocaleDateString("en-GB")
            : "--/--/----"}
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      cellClassName: "w-14 text-right",
      render: (_value: unknown, task: any): JSX.Element => (
        <div className="relative text-right">
          <button
            type="button"
            onClick={() =>
              setOpenOptionsId(openOptionsId === task.id ? null : task.id)
            }
            className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-1.5 text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] hover:shadow-sm"
          >
            <MoreVertical size={16} />
          </button>
          {openOptionsId === task.id && (
            <div className="absolute right-0 z-50 mt-1 w-36 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setEditingTask({ ...task, task: task.title });
                  setIsModalOpen(true);
                  setOpenOptionsId(null);
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-xs font-bold text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
              >
                <Edit2 size={12} /> Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setTaskToDelete(task.id);
                  setIsDeleteModalOpen(true);
                  setOpenOptionsId(null);
                }}
                className="flex w-full items-center gap-2 border-t border-[var(--pt-border)] px-4 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
              >
                <Trash2 size={12} /> Delete
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)]">
      <DeleteModal
        isOpen={isDeleteModalOpen}
        title="Delete Task?"
        description="This action cannot be undone. The task will be permanently removed."
        itemName={tasks.find((t) => t.id === taskToDelete)?.title}
        isDeleting={isDeleting}
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        confirmText="Delete Task"
        cancelText="Cancel"
        isDangerous={true}
      />

      <div className="p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="shrink-0 rounded-lg bg-[var(--pt-accent)] p-2 text-white">
              <ListTodo size={18} className="sm:h-5 sm:w-5" />
            </div>
            <h2 className="truncate text-lg font-bold text-[var(--pt-text)] sm:text-xl">
              Project Tasks
            </h2>
          </div>

          <div className="flex w-full flex-col gap-2 xs:flex-row sm:w-auto sm:items-center sm:gap-3">
            <div className="relative flex min-w-0 flex-1 items-center sm:flex-none">
              <Search
                className="absolute left-3 text-[var(--pt-muted)]"
                size={16}
              />
              <input
                type="text"
                placeholder="Search..."
                className="w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2.5 pr-4 pl-9 text-sm text-[var(--pt-text)] outline-none transition-all placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] sm:w-44 md:w-52"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--pt-btn-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--pt-btn-primary-text)] transition-colors hover:bg-[var(--pt-btn-primary-hover)] sm:w-auto"
            >
              <Plus size={18} /> New Task
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 overflow-x-auto border-b border-[var(--pt-border)] sm:mt-6 sm:gap-6">
          <button
            type="button"
            onClick={() => setShowOnlyMyTasks(false)}
            className={`shrink-0 pb-3 text-sm font-bold transition-all ${
              !showOnlyMyTasks
                ? "border-b-2 border-[var(--pt-accent)] text-[var(--pt-accent)]"
                : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setShowOnlyMyTasks(true)}
            className={`shrink-0 pb-3 text-sm font-bold transition-all ${
              showOnlyMyTasks
                ? "border-b-2 border-[var(--pt-accent)] text-[var(--pt-accent)]"
                : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
            }`}
          >
            My Tasks
          </button>
        </div>
      </div>

      <div className="min-h-[200px] w-full overflow-x-auto">
        {isLoading ? (
          <div className="py-10 text-center text-[var(--pt-muted)]">
            <Loader2 className="mr-2 inline animate-spin" /> Loading...
          </div>
        ) : filteredTasks.length > 0 ? (
          <CustomTable<any>
            data={filteredTasks}
            columns={columns}
            rowKey={(task) => task.id}
            loading={false}
            emptyMessage="No tasks found"
          />
        ) : (
          <div className="px-4 py-12 text-center sm:py-20">
            <div className="flex flex-col items-center justify-center space-y-3">
              <p className="text-sm font-bold text-[var(--pt-text)] sm:text-base">
                {showOnlyMyTasks
                  ? "You have not been assigned any tasks on this project yet"
                  : "No Tasks On This Project Yet"}
              </p>
              {!showOnlyMyTasks && (
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="rounded-lg border border-[var(--pt-btn-primary)] bg-[var(--pt-btn-primary)] px-4 py-2 text-sm font-bold text-[var(--pt-btn-primary-text)] hover:bg-[var(--pt-btn-primary-hover)]"
                >
                  + Create a new task
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <CreateNewTask
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleFormSubmit}
        projectMembers={projectMembers}
        initialData={editingTask}
        projectId={projectId}
        taskType="PROJECT"
      />
    </div>
  );
}
