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
import { StatusBadge, getStatusStyles, getPriorityStyles } from "@/components/common/StatusBadge";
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

  // --- Delete Modal State ---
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

      let owner = { name: "Unassigned", avatar: null };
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
  }, [tasks, projectMembers, systemUsers, currentUserId, showOnlyMyTasks]);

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
          const assignRes: any = await assignTaskAction(finalId, { userIds: data.assigneeIds });
          
          // Show assignment message if available
          if (assignRes?.message) {
            showToast(assignRes.message, assignRes.success ? "success" : "error");
          }
        }

        // Show backend message or default message
        const successMessage = res?.message || (editingTask ? "Task updated successfully" : "Task created successfully");
        showToast(successMessage, "success");
        
        setIsModalOpen(false);
        setEditingTask(null);
        loadData(true);
      } else {
        // Show backend error message if available
        const errorMessage = res?.message || "Failed to save task. Please try again.";
        showToast(errorMessage, "error");
      }
    } catch (e: any) {
      // Show error message from exception
      const errorMessage = e?.message || "An unexpected error occurred while saving the task";
      showToast(errorMessage, "error");
    }
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    setIsDeleting(true);
    try {
      const res: any = await deleteTaskAction(taskToDelete);
      if (res?.message || res?.status) {
        // Show backend message or default message
        const successMessage = res?.message || "Task deleted successfully";
        showToast(successMessage, "success");
        loadData(true);
      } else {
        // Show backend error message
        const errorMessage = res?.message || "Failed to delete task";
        showToast(errorMessage, "error");
      }
    } catch (error: any) {
      // Show error message from exception
      const errorMessage = error?.message || "An error occurred while deleting the task";
      showToast(errorMessage, "error");
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
    }
  };

  const getPriorityStyle = (priority: string) => {
    const p = mapPriority(priority);
    return getPriorityStyles(p);
  };

  const filteredTasks = useMemo(() => {
    return hydratedTasks.filter((task) =>
      task.title?.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [hydratedTasks, searchQuery]);

  // ✅ Define columns for CustomTable2
  const columns: Column<any>[] = [
    {
      key: "title",
      header: "Task Title",
      render: (_value: unknown, task: any): JSX.Element => (
        <span className="text-sm font-semibold text-[#101828]">
          {task.title}
        </span>
      ),
    },
    {
      key: "createdBy",
      header: "Created By",
      render: (_value: unknown, task: any): JSX.Element => (
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <UserIcon size={12} className="text-gray-300 shrink-0" />
          <span className="truncate max-w-[100px] font-medium">
            {getCreatorName(task.createdBy, systemUsers)}
          </span>
        </div>
      ),
    },
    {
      key: "owner",
      header: "Owner",
      render: (_value: unknown, task: any): JSX.Element => (
        <div className="flex items-center gap-2">
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border border-white overflow-hidden ${task.owner.name === "Unassigned" ? "bg-gray-100 text-gray-400" : "bg-gray-100 text-gray-600"}`}
          >
            {task.owner.avatar ? (
              <img src={task.owner.avatar} alt="" />
            ) : (
              task.owner.name?.charAt(0) || "?"
            )}
          </div>
          <span
            className={`text-xs font-medium ${task.owner.name === "Unassigned" ? "text-gray-400 italic" : "text-gray-700"}`}
          >
            {task.owner.name}
          </span>
        </div>
      ),
    },
    {
      key: "displayStatus",
      header: "Status",
      render: (_value: unknown, task: any): JSX.Element => (
        <StatusBadge status={mapStatus(task.displayStatus)} />
      ),
    },
    {
      key: "taskPriority",
      header: "Priority",
      render: (_value: unknown, task: any): JSX.Element => {
        const styles = getPriorityStyle(task.taskPriority);
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${styles.bg} ${styles.text} ${styles.border}`}
          >
            <Flag size={10} fill="currentColor" /> {mapPriority(task.taskPriority)}
          </span>
        );
      },
    },
    {
      key: "deadline",
      header: "Deadline",
      render: (_value: unknown, task: any): JSX.Element => (
        <span className="text-xs font-medium text-gray-600">
          {task.deadline
            ? new Date(task.deadline).toLocaleDateString("en-GB")
            : "--/--/----"}
        </span>
      ),
    },
    
    {
      key: "actions",
      header: "Actions",
      render: (_value: unknown, task: any): JSX.Element => (
        <div className="text-right relative">
          <button
            onClick={() =>
              setOpenOptionsId(openOptionsId === task.id ? null : task.id)
            }
            className="p-1.5 text-gray-400 border border-gray-200 rounded-lg hover:bg-white hover:shadow-sm"
          >
            <MoreVertical size={16} />
          </button>
          {openOptionsId === task.id && (
            <div className="absolute right-0 mt-1 w-36 bg-white border border-gray-100 rounded-lg shadow-xl z-50 py-1">
              <button
                onClick={() => {
                  setEditingTask({ ...task, task: task.title });
                  setIsModalOpen(true);
                  setOpenOptionsId(null);
                }}
                className="w-full px-4 py-2 text-xs font-bold text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2"
              >
                <Edit2 size={12} /> Edit
              </button>
              <button
                onClick={() => {
                  setTaskToDelete(task.id);
                  setIsDeleteModalOpen(true);
                  setOpenOptionsId(null);
                }}
                className="w-full px-4 py-2 text-xs font-bold text-left text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-50"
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
    <div className="bg-white border border-gray-100 overflow-hidden rounded-xl">
      {/* ✅ Using DeleteModal component */}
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

      <div className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#3B82F6] rounded-lg text-white">
              <ListTodo size={20} />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">Project Tasks</h2>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex items-center">
              <Search className="absolute left-3 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search..."
                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none w-48 focus:border-blue-500 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold hover:bg-black transition-colors"
            >
              <Plus size={18} /> New Task
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 mt-6 border-b border-gray-100">
          <button
            onClick={() => setShowOnlyMyTasks(false)}
            className={`pb-3 text-sm font-bold transition-all ${!showOnlyMyTasks ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 hover:text-gray-900"}`}
          >
            All
          </button>
          <button
            onClick={() => setShowOnlyMyTasks(true)}
            className={`pb-3 text-sm font-bold transition-all ${showOnlyMyTasks ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 hover:text-gray-900"}`}
          >
            My Tasks
          </button>
        </div>
      </div>

      <div className="overflow-x-auto min-h-[200px]">
        {isLoading ? (
          <div className="py-10 text-center text-gray-400">
            <Loader2 className="animate-spin inline mr-2" /> Loading...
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
          <div className="py-20 text-center">
            <div className="flex flex-col items-center justify-center space-y-2">
              <p className="text-m font-bold text-gray-900">
                {showOnlyMyTasks
                  ? "You have not been assigned any tasks on this project yet"
                  : "No Tasks On This Project Yet"}
              </p>
              {!showOnlyMyTasks && (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="text-white font-bold text-s border rounded-lg bg-gray-800 hover:bg-black p-2"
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