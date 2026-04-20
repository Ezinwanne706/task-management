'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Plus,
  X,
  ListFilter,
  Loader2,
  AlertCircle,
  Search
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { useUser } from "@/context/UserContext";

// --- Components ---
import CreateNewTask from "@/components/modal/CreateNewTask";
import TaskSidebar from "@/components/my-tasks/TaskSideBar";
import TaskTable from "@/components/my-tasks/TaskTable";
import { Task } from "@/utils/types";

// --- Actions ---
import { createTaskAction, CreateTaskPayload } from "@/actions/tasks/createTask";
import { deleteTaskAction } from "@/actions/tasks/deleteTask";
import { updateTaskAction } from "@/actions/tasks/updateTask";
import { updateTaskStatusAction } from "@/actions/tasks/updateTaskStatus";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getUsersAction, User } from "@/actions/users/getAllUsers";

function DeleteTaskModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="mb-2 text-xl font-bold text-center text-gray-900">Delete Task?</h3>
        <p className="mb-6 text-sm text-center text-gray-500">
          This action cannot be undone. This will permanently remove the task from your list.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyTasksPage() {
  const { showToast } = useToast();
  const { realUser, isLoading: authLoading } = useUser();

  // -- State --
  const [verifiedUserId, setVerifiedUserId] = useState<string | undefined>(undefined);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

  // -- Filter & Search Logic --
  const [taskType, setTaskType] = useState<"all" | "personal" | "project">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [taskStatus, setTaskStatus] = useState("");
  const [taskPriority, setTaskPriority] = useState("");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
  const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // 1. Identity Verification & User Loading
  useEffect(() => {
    async function verifyAndLoadUsers() {
      const contextId = realUser?.userId;
      const userRes = await getUsersAction({ pageSize: 100 });
      if (userRes.success) {
        setSystemUsers(userRes.data);
      }
      if (contextId) {
        setVerifiedUserId(contextId);
      }
    }
    if (!authLoading) verifyAndLoadUsers();
  }, [realUser, authLoading]);

  // 2. Fetch Tasks with combined Search and Filter queries
  const fetchTasks = useCallback(async () => {
    if (!verifiedUserId) return;
    try {
      setIsLoading(true);
      const params: any = { 
        pageSize: 100, 
        assigneeId: verifiedUserId,
        currentPage 
      };

      if (searchQuery) params.search = searchQuery;
      if (taskStatus) params.taskStatus = taskStatus;
      if (taskPriority) params.taskPriority = taskPriority;
      if (taskType !== "all") params.taskType = taskType.toUpperCase();

      const result = await getTasksAction(params);
      if (result.success) {
        setTasks(result.data);
      }
    } catch (error: any) {
      showToast("Failed to load tasks", "error");
      setTasks([]);
    } finally {
      setIsLoading(false);
    }
  }, [verifiedUserId, searchQuery, taskStatus, taskPriority, taskType, currentPage, showToast]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchTasks();
    }, 400);
    return () => clearTimeout(handler);
  }, [fetchTasks]);

  // 3. Name Resolution
  const hydratedTasks = useMemo(() => {
    return tasks.map((task) => {
      const assigneeId = task.assigneeIds?.[0];
      let resolvedName = "Unassigned";
      if (assigneeId) {
        const match = systemUsers.find((u) => u.id === assigneeId);
        resolvedName = match ? `${match.firstName} ${match.lastName}` : "Team Member";
      }
      return { ...task, resolvedName };
    });
  }, [tasks, systemUsers]);

  // 4. Create / Update Handler
  const handleCreateOrUpdateTask = async (data: CreateTaskPayload) => {
    if (!verifiedUserId) {
      showToast("User session not verified.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const isEditing = !!editingTask;
      const finalPayload: CreateTaskPayload = {
        ...data,
        taskPriority: (data.taskPriority as string) === "MID" ? "MEDIUM" : data.taskPriority,
        assigneeIds: (data.assigneeIds && data.assigneeIds.length > 0) ? data.assigneeIds : [verifiedUserId],
      };

      const response =
        isEditing && editingTask.id
          ? await updateTaskAction(editingTask.id, finalPayload)
          : await createTaskAction(finalPayload);

      if (response?.message) {
        showToast(isEditing ? "Task updated" : "Task created", "success");
        fetchTasks();
        setIsModalOpen(false);
        setEditingTask(null);
      }
    } catch (error: any) {
      showToast(error.message || "Failed to save task", "error");
    } finally {
      setIsSaving(false);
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
      showToast("Task deleted", "success");
      fetchTasks();
      setIsDeleteModalOpen(false);
    } catch (error: any) {
      showToast("Failed to delete", "error");
    } finally {
      setIsProcessingId(null);
      setTaskToDelete(null);
    }
  };

  const handleToggleStatus = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setIsProcessingId(id);
    try {
      const newStatus = task.taskStatus === "COMPLETED" ? "TO_DO" : "COMPLETED";
      await updateTaskStatusAction(id, newStatus);
      fetchTasks();
    } catch (error: any) {
      showToast("Failed to update status", "error");
    } finally {
      setIsProcessingId(null);
    }
  };

  // 5. Weekly Grouping
  const { thisWeeksTasks, otherTasks, totalThisWeekCount, totalOthersCount } = useMemo(() => {
    const sortedResults = [...hydratedTasks].sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });

    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const weekly = sortedResults.filter((t) => {
      const d = new Date(t.deadline);
      return d >= startOfWeek && d <= endOfWeek;
    });
    const others = sortedResults.filter((t) => !weekly.some((w) => w.id === t.id));

    return {
      thisWeeksTasks: weekly,
      otherTasks: others,
      totalThisWeekCount: weekly.length,
      totalOthersCount: others.length,
    };
  }, [hydratedTasks]);

  const tasksCreated = tasks.length;
  const completedCount = tasks.filter((t) => t?.taskStatus === "COMPLETED" ).length;
  const overdueCount = tasks.filter((t) => t?.taskStatus === "OVERDUE").length;
  const progressPercentage = tasksCreated > 0 ? Math.round((completedCount / tasksCreated) * 100) : 0;

  if (authLoading || (isLoading && !verifiedUserId)) {
    return (
      <div className="flex-1 flex items-center justify-center h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row overflow-hidden">
      <CreateNewTask
        isOpen={isModalOpen}
        taskType={(editingTask?.taskType as "PERSONAL" | "PROJECT") || "PERSONAL"}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleCreateOrUpdateTask}
        initialData={editingTask}
        currentUserId={verifiedUserId}
      />

      <DeleteTaskModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDeleteTask}
        isLoading={!!isProcessingId}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <header className="px-8 py-6">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <Image src="/Group.svg" alt="Logo" width={32} height={32} />
              <h1 className="text-2xl font-bold text-gray-800">My Tasks</h1>
            </div>

            <div className="flex justify-between items-center">
              <nav className="flex gap-6">
                {["all", "personal", "project"].map((type) => (
                  <button
                    key={type}
                    onClick={() => { setTaskType(type as any); setCurrentPage(1); }}
                    className={`pb-2 capitalize text-sm font-bold border-b-2 transition-all ${
                      taskType === type ? "text-blue-600 border-blue-600" : "text-gray-400 border-transparent"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </nav>

              <div className="flex gap-3 relative">
                <button 
                  onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                  className={`inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold border shadow-sm transition-all ${isFilterDropdownOpen ? 'border-blue-500 ring-2 ring-blue-50' : 'border-gray-100'}`}
                >
                  <ListFilter size={20} className="text-gray-500" />
                  <span>Filter</span>
                </button>

                {/* Combined Search & Filter Dropdown */}
                {isFilterDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white border border-gray-100 rounded-2xl shadow-xl z-[120] p-4 space-y-4 animate-in fade-in zoom-in duration-150">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input 
                        type="text"
                        placeholder="Search by name..."
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-100"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase ml-1">Status</span>
                        <select 
                          className="w-full p-2 bg-gray-50 border-none rounded-xl text-xs font-bold outline-none"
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
                        <span className="text-[10px] font-bold text-gray-400 uppercase ml-1">Priority</span>
                        <select 
                          className="w-full p-2 bg-gray-50 border-none rounded-xl text-xs font-bold outline-none"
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
                      onClick={() => { setSearchQuery(""); setTaskStatus(""); setTaskPriority(""); }}
                      className="w-full py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      Reset All
                    </button>
                  </div>
                )}

                <button
                  onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-black text-white"
                >
                  <Plus size={16} /> New Task
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full p-8 flex-1">
          {isLoading && tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-500 font-medium">Loading tasks...</p>
            </div>
          ) : hydratedTasks.length > 0 ? (
            <div className="space-y-6">
              <TaskTable
                title="This Week's To-Do"
                count={totalThisWeekCount}
                tasks={thisWeeksTasks}
                isExpanded={thisWeeksExpanded}
                onToggleExpansion={() => setThisWeeksExpanded(!thisWeeksExpanded)}
                onToggleCompleted={handleToggleStatus}
                onEditTask={(task) => { setEditingTask(task); setIsModalOpen(true); }}
                onDeleteTask={handleDeleteTask}
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
                isProcessingId={isProcessingId}
                icon="/Rectangle 1896-2.svg"
              />
              <TaskTable
                title="Other Tasks"
                count={totalOthersCount}
                tasks={otherTasks}
                isExpanded={otherTasksExpanded}
                onToggleExpansion={() => setOtherTasksExpanded(!otherTasksExpanded)}
                onToggleCompleted={handleToggleStatus}
                onEditTask={(task) => { setEditingTask(task); setIsModalOpen(true); }}
                onDeleteTask={handleDeleteTask}
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
                isProcessingId={isProcessingId}
                icon="/Rectangle 1896.svg"
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-20">
              <Image src="/not-found.svg" alt="No tasks" width={280} height={280} />
              <h3 className="text-xl font-bold text-gray-800 mt-4">You don’t have any tasks yet</h3>
              <p>Your tasks will appear here once you create them</p>
              <button
                onClick={() => { setEditingTask(null); setIsModalOpen(true); }}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold bg-black text-white shadow-lg hover:bg-gray-800 transition-all active:scale-95"
              >
                <Plus size={18} /> Create Task
              </button>
            </div>
          )}
        </main>
      </div>

      <div className="w-80 shrink-0 bg-white border-l border-gray-100">
        <TaskSidebar
          tasksCreated={tasksCreated}
          overdueTasks={overdueCount}
          completedTasks={completedCount}
          progressPercentage={progressPercentage}
        />
      </div>
    </div>
  );
}