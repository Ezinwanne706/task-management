'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ListTodo,
  Plus,
  MoreVertical,
  Flag,
  Trash2,
  Edit2,
  Search,
  X,
  Loader2,
  UserCircle,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { usePathname } from "next/navigation";

// --- Standardized Modal ---
import CreateNewTask from "@/components/modal/CreateNewTask";

// --- Actions ---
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

export default function TasksSection({ projectId }: { projectId: string }) {
  const { showToast } = useToast();
  const pathname = usePathname();

  // -- State --
  const [tasks, setTasks] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openOptionsId, setOpenOptionsId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [showOnlyMyTasks, setShowOnlyMyTasks] = useState(false);
  const currentUserId = "U-JDY12J1WRDXF7H"; 

  const loadData = useCallback(
    async (isSilent = false) => {
      if (!projectId) return;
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
          tasksRes = await getTasksAction({ projectId, pageSize: 100 });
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
            
            const fName = userMatch?.firstName || m.user?.firstName || m.firstName || "";
            const lName = userMatch?.lastName || m.user?.lastName || m.lastName || "";
            const fullName = `${fName} ${lName}`.trim();

            return {
              id: userId,
              name: fullName || m.user?.email || m.email || `User ${userId.slice(-4)}`,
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
    [projectId, showOnlyMyTasks]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const hydratedTasks = useMemo(() => {
    return tasks.map((task) => {
      const assigneeId =
        task.assigneeIds?.[0] ||
        task.assignees?.[0]?.userId ||
        task.assignees?.[0]?.id;

      let resolvedName = "Unassigned";
      if (assigneeId) {
        const match = projectMembers.find((m) => m.id === assigneeId) || 
                      systemUsers.find((u) => u.id === assigneeId);
        
        if (match) {
          resolvedName = 'name' in match ? match.name : `${match.firstName} ${match.lastName}`;
        }
      }
      return { ...task, resolvedName };
    });
  }, [tasks, projectMembers, systemUsers]);

  const handleDelete = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    const previousTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setOpenOptionsId(null);

    try {
      const res = await deleteTaskAction(taskId);
      if (res?.message) {
        showToast("Task deleted", "success");
      } else {
        setTasks(previousTasks);
        showToast(res?.message || "Error deleting task", "error");
      }
    } catch (error) {
      setTasks(previousTasks);
      showToast("Connection error", "error");
    }
  };

  const handleFormSubmit = async (data: any, selectedUserIds?: string[]) => {
    try {
      const normalizedPriority = (data.taskPriority as string) === "MID" ? "MEDIUM" : data.taskPriority;
      
      // Map 'task' field from modal back to 'title' field for the API Action
      const payload: CreateTaskPayload = {
        ...data,
        title: data.task || data.title,
        taskPriority: normalizedPriority as any,
        projectId: projectId,
        taskType: "PROJECT" as const,
        taskStatus: editingTask ? data.taskStatus || editingTask.taskStatus : data.taskStatus || "TO_DO",
      };

      let res: any = editingTask ? await updateTaskAction(editingTask.id, payload) : await createTaskAction(payload);

      if (res && (res.success || res.status || res.data?.id)) {
        const finalTaskId = res.data?.id || res.id || editingTask?.id;
        if (finalTaskId && selectedUserIds?.length) {
          await assignTaskAction(finalTaskId, selectedUserIds, pathname);
        }

        showToast(editingTask ? "Task updated" : "Task created", "success");
        setIsModalOpen(false);
        setEditingTask(null);
        setTimeout(() => loadData(true), 1000);
      } else {
        showToast(res?.message || "Error saving task", "error");
      }
    } catch (error) {
      showToast("Error saving task", "error");
    }
  };

  const filteredTasks = hydratedTasks.filter((task) =>
    task.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "COMPLETED": return "bg-[#ECFDF3] text-[#027A48]";
      case "IN_PROGRESS": return "bg-[#EFF8FF] text-[#175CD3]";
      default: return "bg-[#F2F4F7] text-[#344054]";
    }
  };

  const getPriorityStyle = (priority: string) => {
    const p = priority?.toUpperCase();
    switch (p) {
      case "HIGH": return "text-[#D92D20] bg-[#FFF1F0] border-[#FEE2E2]";
      case "MEDIUM":
      case "MID": return "text-[#B54708] bg-[#FFFAEB] border-[#FEF0C7]";
      default: return "text-[#027A48] bg-[#ECFDF3] border-[#D1FADF]";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#3B82F6] rounded-lg text-white">
              <ListTodo size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#101828]">Project Tasks</h2>
              <button
                onClick={() => setShowOnlyMyTasks(!showOnlyMyTasks)}
                className={`text-xs mt-1 font-semibold flex items-center gap-1 transition-colors ${showOnlyMyTasks ? "text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
              >
                <UserCircle size={14} />
                {showOnlyMyTasks ? "Showing My Tasks" : "Show My Tasks"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className={`relative transition-all duration-300 ${isSearchExpanded ? "w-full sm:w-64" : "w-auto"}`}>
              {!isSearchExpanded ? (
                <button onClick={() => setIsSearchExpanded(true)} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-[#344054]">
                  <Search size={18} /> Filter
                </button>
              ) : (
                <div className="relative flex items-center">
                  <Search className="absolute left-3 text-[#667085]" size={16} />
                  <input autoFocus type="text" placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-8 py-2 border rounded-lg text-sm outline-none" />
                  <button onClick={() => { setIsSearchExpanded(false); setSearchQuery(""); }} className="absolute right-2 text-[#667085]">
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
            <button onClick={() => { setEditingTask(null); setIsModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold">
              <Plus size={18} /> New Task
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-t border-gray-200">
          <thead className="bg-[#F9FAFB] text-[#667085] text-xs font-semibold uppercase">
            <tr>
              <th className="py-4 px-8">Task Title</th>
              <th className="py-4 px-4 text-center">Owner</th>
              <th className="py-4 px-4 text-center">Priority</th>
              <th className="py-4 px-4 text-center">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading && tasks.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-gray-500 font-medium">
                  <Loader2 className="animate-spin inline-block text-[#3B82F6] mr-2" size={20} />
                  Loading...
                </td>
              </tr>
            ) : filteredTasks.length === 0 ? (
              <tr><td colSpan={5} className="py-10 text-center text-gray-400">No tasks found.</td></tr>
            ) : (
              filteredTasks.map((task) => (
                <tr key={task.id} className="group hover:bg-gray-50 transition-colors">
                  <td className="py-5 px-8 text-sm font-medium text-[#101828]">{task.title}</td>
                  <td className="py-5 px-4 text-center">
                    <span className="text-xs font-bold text-gray-700">{task.resolvedName}</span>
                  </td>
                  <td className="py-5 px-4 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase ${getPriorityStyle(task.taskPriority)}`}>
                      <Flag size={10} fill="currentColor" /> {task.taskPriority}
                    </span>
                  </td>
                  <td className="py-5 px-4 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${getStatusStyle(task.taskStatus)}`}>
                      {task.taskStatus?.replace("_", " ") || "TODO"}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-right relative">
                    <button onClick={() => setOpenOptionsId(openOptionsId === task.id ? null : task.id)} className="p-2 text-[#98A2B3] border rounded-lg hover:bg-gray-100">
                      <MoreVertical size={18} />
                    </button>
                    {openOptionsId === task.id && (
                      <div className="absolute right-6 mt-2 w-44 bg-white border rounded-xl shadow-xl z-50 py-1 overflow-hidden">
                        <button
                          onClick={() => {
                            const currentIds = task.assigneeIds || task.assignees?.map((a: any) => a.userId || a.id) || [];
                            // Map 'title' to 'task' for the modal form inputs to recognize the value
                            setEditingTask({ 
                                ...task, 
                                task: task.title, 
                                selectedUserIds: currentIds 
                            });
                            setIsModalOpen(true);
                            setOpenOptionsId(null);
                          }}
                          className="w-full px-4 py-2 text-sm font-semibold hover:bg-gray-50 flex items-center gap-2 text-gray-700"
                        >
                          <Edit2 size={14} /> Edit Details
                        </button>
                        <button onClick={() => handleDelete(task.id)} className="w-full px-4 py-2 text-sm font-semibold hover:bg-red-50 flex items-center gap-2 text-red-600 border-t border-gray-50">
                          <Trash2 size={14} /> Delete Task
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <CreateNewTask
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingTask(null); }}
        onSubmit={handleFormSubmit}
        projectMembers={projectMembers}
        initialData={editingTask}
        projectId={projectId}
        taskType="PROJECT"
      />
    </div>
  );
}