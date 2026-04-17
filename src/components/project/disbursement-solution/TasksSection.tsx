'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  ListTodo,Plus,MoreVertical,Flag,Trash2,Edit2,Search,X,Loader2,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { usePathname } from "next/navigation";

import CreateNewTask from "@/components/modal/CreateNewTask";

import { createTaskAction, CreateTaskPayload } from "@/actions/tasks/createTask";
import { deleteTaskAction } from "@/actions/tasks/deleteTask";
import { updateTaskAction } from "@/actions/tasks/updateTask";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { assignTaskAction } from "@/actions/tasks/assignTask";
import { getMembers } from "@/actions/members/getMembers";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { getTasksByUserAction } from "@/actions/tasks/getUserTasks";
import { useUser } from "@/context/UserContext"; 

export default function TasksSection({ projectId }: { projectId: string }) {
  const { showToast } = useToast();
  const pathname = usePathname();
  const { realUser } = useUser(); // Get authenticated user

  const [tasks, setTasks] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openOptionsId, setOpenOptionsId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlyMyTasks, setShowOnlyMyTasks] = useState(false);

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
            search: searchQuery 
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
            const fName = userMatch?.firstName || m.user?.firstName || "";
            const lName = userMatch?.lastName || m.user?.lastName || "";
            return {
              id: userId,
              name: `${fName} ${lName}`.trim() || m.email || "Unknown Member",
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
    [projectId, showOnlyMyTasks, currentUserId, searchQuery]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        loadData(true);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, loadData]);

  const hydratedTasks = useMemo(() => {
    const me = systemUsers.find(u => u.id === currentUserId);
    const myName = me ? `${me.firstName} ${me.lastName}` : "Me";

    return tasks.map((task) => {
      const assigneeId =
        task.assigneeId || 
        task.userId || 
        task.assigneeIds?.[0] ||
        task.assignees?.[0]?.userId ||
        task.assignees?.[0]?.id ||
        task.creatorId; 

      let owner = { name: "Unassigned", avatar: null };
      
      if (currentUserId && assigneeId === currentUserId) {
        owner = { name: myName, avatar: null };
      } else if (assigneeId) {
        const match = projectMembers.find((m) => m.id === assigneeId) || 
                      systemUsers.find((u) => u.id === assigneeId);
        if (match) {
          owner = {
            name: 'name' in match ? match.name : `${match.firstName} ${match.lastName}`,
            avatar: (match as any).avatar || null
          };
        }
      }
      
      if (owner.name === "Unassigned" && task.user) {
        owner = {
            name: `${task.user.firstName || ''} ${task.user.lastName || ''}`.trim() || task.user.name || "Member",
            avatar: task.user.avatar || null
        };
      }

      return { ...task, owner };
    });
  }, [tasks, projectMembers, systemUsers, currentUserId]);

  const handleFormSubmit = async (data: any, selectedUserIds?: string[]) => {
    if (!currentUserId) {
        showToast("Session expired. Please log in.", "error");
        return;
    }

    try {
      const payload: CreateTaskPayload = {
        ...data,
        title: data.task || data.title,
        projectId,
        taskType: "PROJECT",
        taskStatus: editingTask ? data.taskStatus : "TO_DO",
        createdBy: currentUserId, 
      };

      const res: any = editingTask 
        ? await updateTaskAction(editingTask.id, payload) 
        : await createTaskAction(payload);

      if (res?.success || res?.status) {
        const finalId = res.data?.id || editingTask?.id;
        
        const assignees = selectedUserIds?.length 
            ? selectedUserIds 
            : [currentUserId];

        if (finalId) {
          await assignTaskAction(finalId, assignees, pathname);
        }

        showToast("Success", "success");
        setIsModalOpen(false);
        setEditingTask(null);
        loadData(true);
      }
    } catch (e) {
      showToast("Error saving task", "error");
    }
  };
  
  const filteredTasks = useMemo(() => {
    if (showOnlyMyTasks) {
      return hydratedTasks.filter((task) =>
        task.title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return hydratedTasks;
  }, [hydratedTasks, searchQuery, showOnlyMyTasks]);

  const getStatusStyle = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED": return "bg-[#ECFDF3] text-[#027A48] border-[#ABEFC6]";
      case "IN_PROGRESS": return "bg-[#EFF8FF] text-[#175CD3] border-[#B2DDFF]";
      case "OVERDUE": return "bg-[#FFF1F0] text-[#D92D20] border-[#FEE4E2]";
      default: return "bg-[#F2F4F7] text-[#344054] border-[#EAECF0]";
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority?.toUpperCase()) {
      case "HIGH": return "text-[#D92D20] bg-[#FFF1F0] border-[#FEE2E2]";
      case "MEDIUM":
      case "MID": return "text-[#B54708] bg-[#FFFAEB] border-[#FEF0C7]";
      default: return "text-[#027A48] bg-[#ECFDF3] border-[#D1FADF]";
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!confirm("Delete this task?")) return;
    try {
      const res = await deleteTaskAction(taskId);
      if (res?.message || res?.status) {
        showToast("Task deleted", "success");
        loadData(true);
      }
    } catch (error) {
      showToast("Error deleting", "error");
    }
  };

  return (
    <div className="bg-white border border-white overflow-hidden ">
      <div className="p-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#3B82F6] rounded-lg text-white">
              <ListTodo size={20} />
            </div>
            <h2 className="text-xl font-bold text-[#101828]">All Tasks</h2>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex items-center">
               <Search className="absolute left-3 text-gray-400" size={16} />
               <input 
                type="text" 
                placeholder="Search tasks..." 
                className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none w-48 focus:border-blue-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold">
              <Plus size={18} /> New Task
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 mt-6 border-b border-gray-100">
          <button 
            onClick={() => setShowOnlyMyTasks(false)}
            className={`pb-3 text-sm font-semibold transition-all ${!showOnlyMyTasks ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 hover:text-gray-900"}`}
          >
            All
          </button>
          <button 
            onClick={() => setShowOnlyMyTasks(true)}
            className={`pb-3 text-sm font-semibold transition-all ${showOnlyMyTasks ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-500 hover:text-gray-900"}`}
          >
            My Tasks
          </button>
        </div>
      </div>

      <div className="overflow-x-auto min-h-[200px]">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#F9FAFB] text-[#667085] text-[11px] font-bold uppercase tracking-wider">
            <tr>
              <th className="py-4 px-6">Task Title</th>
              <th className="py-4 px-4">Owner</th>
              <th className="py-4 px-4">Status</th>
              <th className="py-4 px-4">Type</th>
              <th className="py-4 px-4">Priority</th>
              <th className="py-4 px-4">Deadline</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {isLoading ? (
              <tr><td colSpan={7} className="py-10 text-center text-gray-400"><Loader2 className="animate-spin inline mr-2"/> Loading...</td></tr>
            ) : filteredTasks.map((task) => (
              <tr key={task.id} className="hover:bg-gray-50 transition-colors group">
                <td className="py-4 px-6 text-sm font-semibold text-[#101828] border-b border-gray-100">{task.title}</td>
                
                <td className="py-4 px-4 border-b border-l border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-100 border border-white flex items-center justify-center text-[10px] font-bold text-gray-600 overflow-hidden">
                      {task.owner.avatar ? <img src={task.owner.avatar} alt=""/> : (task.owner.name?.charAt(0) || "?")}
                    </div>
                    <span className="text-xs font-medium text-gray-700">{task.owner.name}</span>
                  </div>
                </td>

                <td className="py-4 px-4 border-b border-l border-gray-100">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase ${getStatusStyle(task.taskStatus)}`}>
                    {task.taskStatus?.replace("_", " ") || "TODO"}
                  </span>
                </td>

                <td className="py-4 px-4 text-xs font-medium text-gray-500 border-b border-l border-gray-100">
                    {task.taskType === "PROJECT" ? "Project" : "Personal"}
                </td>

                <td className="py-4 px-4 border-b border-l border-gray-100">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${getPriorityStyle(task.taskPriority)}`}>
                    <Flag size={10} fill="currentColor" /> {task.taskPriority || 'LOW'}
                  </span>
                </td>

                <td className="py-4 px-4 text-xs font-medium text-gray-600 border-b border-l border-gray-100">
                   {task.deadline ? new Date(task.deadline).toLocaleDateString('en-GB') : '--/--/----'}
                </td>

                <td className="py-4 px-6 text-right relative border-b border-l border-gray-100">
                  <button onClick={() => setOpenOptionsId(openOptionsId === task.id ? null : task.id)} className="p-1.5 text-gray-400 border border-gray-200 rounded-lg hover:bg-white hover:shadow-sm">
                    <MoreVertical size={16} />
                  </button>
                  {openOptionsId === task.id && (
                    <div className="absolute right-6 mt-1 w-36 bg-white border border-gray-100 rounded-lg shadow-xl z-50 py-1">
                      <button onClick={() => { setEditingTask({...task, task: task.title}); setIsModalOpen(true); setOpenOptionsId(null); }} className="w-full px-4 py-2 text-xs font-bold text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                        <Edit2 size={12}/> Edit
                      </button>
                      <button onClick={() => handleDelete(task.id)} className="w-full px-4 py-2 text-xs font-bold text-left text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-gray-50">
                        <Trash2 size={12}/> Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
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