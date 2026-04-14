/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import {
<<<<<<< HEAD
	ListTodo,
	ChevronDown,
	Plus,
	MoreVertical,
	Flag,
	Trash2,
	Edit2,
	Search,
	X,
	Loader2,
} from 'lucide-react';
=======
  ListTodo,Plus,MoreVertical,Flag,Trash2,Edit2,Search,X,Loader2,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { usePathname } from "next/navigation";
>>>>>>> origin/chigozim-track

import CreateNewTask from "@/components/modal/CreateNewTask";

<<<<<<< HEAD
// API Actions
import {
	createTaskAction,
	CreateTaskPayload,
} from '@/actions/tasks/createTask';
import { deleteTaskAction } from '@/actions/tasks/deleteTask';
import { updateTaskAction } from '@/actions/tasks/updateTask';
import { getTasksAction } from '@/actions/tasks/getTask';
import { assignTaskAction } from '@/actions/tasks/assignTask';
import { Task } from '@/utils/types';

interface TasksSectionProps {
	projectId: string;
	projectMembers?: any[];
}

export default function TasksSection({
	projectId,
	projectMembers = [],
}: TasksSectionProps) {
	const { showToast } = useToast();
	const pathname = usePathname();

	// -- State --
	const [tasks, setTasks] = useState<Task[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [openOptionsId, setOpenOptionsId] = useState<string | null>(null);
	const [editingTask, setEditingTask] = useState<Task | null>(null);
	const [isSearchExpanded, setIsSearchExpanded] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');

	const loadTasks = useCallback(async () => {
		if (!projectId) return;
		setIsLoading(true);
		try {
			const response = await getTasksAction({
				projectId: projectId,
				pageSize: 100,
			});

			if (response?.success) {
				setTasks(response.data);
			} else {
				showToast(response?.error || 'Failed to sync tasks', 'error');
			}
		} catch (error) {
			console.error('Task fetch error:', error);
		} finally {
			setIsLoading(false);
		}
	}, [projectId, showToast]);

	useEffect(() => {
		loadTasks();
	}, [loadTasks]);

	// Calculate progress (no context update needed)
	useEffect(() => {
		if (!projectId || tasks.length === 0) return;

		const total = tasks.length;
		const completed = tasks.filter((t) => t.taskStatus === 'COMPLETED').length;
		const progress = Math.round((completed / total) * 100);

		console.log(
			`Project ${projectId} progress: ${progress}% (${completed}/${total})`,
		);
	}, [tasks, projectId]);

	const handleFormSubmit = async (
		data: CreateTaskPayload,
		selectedUserIds: string[],
	) => {
		try {
			const payload: CreateTaskPayload = {
				...data,
				projectId: projectId,
				taskType: 'PROJECT',
			};

			let res;
			if (editingTask && editingTask.id) {
				// ✅ Check if editingTask.id exists
				res = await updateTaskAction(editingTask.id, payload);
			} else {
				res = await createTaskAction(payload);
			}

			if (res && res.status) {
				if (selectedUserIds.length > 0 && res.data.id) {
					await assignTaskAction(res.data.id, selectedUserIds, pathname);
				}

				showToast(
					editingTask ? 'Task updated' : 'Task created and assigned',
					'success',
				);

				setTimeout(() => {
					loadTasks();
				}, 500);

				setIsModalOpen(false);
				setEditingTask(null);
			} else {
				showToast(res?.message || 'Server rejected request', 'error');
			}
		} catch (error: any) {
			showToast(error.message || 'API Error', 'error');
		}
	};

	const handleDelete = async (id: string) => {
		if (!id) return;
		const res = await deleteTaskAction(id);
		if ((res as any)?.success) {
			setTasks((prev) => prev.filter((t) => t.id !== id));
			showToast('Task deleted', 'success');
			setOpenOptionsId(null);
		}
	};

	const filteredTasks = tasks.filter(
		(task) =>
			task.title?.toLowerCase().includes(searchQuery.toLowerCase()) || false,
	);

	const getStatusStyle = (status: string) => {
		switch (status) {
			case 'COMPLETED':
				return 'bg-[#ECFDF3] text-[#027A48]';
			case 'IN_PROGRESS':
				return 'bg-[#EFF8FF] text-[#175CD3]';
			default:
				return 'bg-[#F2F4F7] text-[#344054]';
		}
	};

	const getPriorityStyle = (priority: string) => {
		switch (priority) {
			case 'HIGH':
				return 'text-[#D92D20] bg-[#FFF1F0] border-[#FEE2E2]';
			case 'MEDIUM':
				return 'text-[#B54708] bg-[#FFFAEB] border-[#FEF0C7]';
			default:
				return 'text-[#027A48] bg-[#ECFDF3] border-[#D1FADF]';
		}
	};

	if (isLoading && tasks.length === 0) {
		return (
			<div className='p-20 flex flex-col items-center justify-center bg-white rounded-xl border'>
				<Loader2
					className='animate-spin text-blue-500 mb-2'
					size={32}
				/>
				<p className='text-sm text-gray-500 font-bold'>
					Syncing project tasks...
				</p>
			</div>
		);
	}

	return (
		<div className='bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden'>
			<div className='p-6 pb-0'>
				<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
					<div className='flex items-center gap-3'>
						<div className='p-2 bg-[#3B82F6] rounded-lg text-white'>
							<ListTodo size={20} />
						</div>
						<h2 className='text-xl font-bold text-[#101828]'>
							{activeTab === 'all' ? 'All Project Tasks' : 'My Tasks'}
						</h2>
					</div>

					<div className='flex items-center gap-3 w-full sm:w-auto'>
						<div
							className={`relative transition-all duration-300 ${isSearchExpanded ? 'w-full sm:w-64' : 'w-auto'}`}
						>
							{!isSearchExpanded ? (
								<button
									onClick={() => setIsSearchExpanded(true)}
									className='flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-[#344054]'
								>
									<Search size={18} />
									Filter
								</button>
							) : (
								<div className='relative flex items-center'>
									<Search
										className='absolute left-3 text-[#667085]'
										size={16}
									/>
									<input
										autoFocus
										type='text'
										placeholder='Search...'
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className='w-full pl-9 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none'
									/>
									<button
										onClick={() => {
											setIsSearchExpanded(false);
											setSearchQuery('');
										}}
										className='absolute right-2 text-[#667085]'
									>
										<X size={14} />
									</button>
								</div>
							)}
						</div>

						<button
							onClick={() => {
								setEditingTask(null);
								setIsModalOpen(true);
							}}
							className='flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold shrink-0 active:scale-95 transition-all'
						>
							<Plus size={18} /> New Task
						</button>
					</div>
				</div>

				<div className='flex gap-8'>
					{['all', 'my'].map((tab) => (
						<button
							key={tab}
							onClick={() => setActiveTab(tab as any)}
							className={`pb-4 text-sm font-semibold transition-all relative ${activeTab === tab ? 'text-[#3B82F6]' : 'text-[#667085]'}`}
						>
							{tab === 'all' ? 'All Tasks' : 'My Tasks'}
							{activeTab === tab && (
								<motion.div
									layoutId='activeTab'
									className='absolute bottom-0 left-0 w-full h-0.5 bg-[#3B82F6]'
								/>
							)}
						</button>
					))}
				</div>
			</div>

			<div className='overflow-x-auto'>
				<table className='w-full text-left border-t border-gray-200'>
					<thead className='bg-[#F9FAFB]'>
						<tr className='text-[#667085] text-xs font-semibold uppercase'>
							<th className='py-4 px-8'>Task Title</th>
							<th className='py-4 px-4 text-center'>Status</th>
							<th className='py-4 px-4 text-center'>Priority</th>
							<th className='py-4 px-6 text-right'>Actions</th>
						</tr>
					</thead>
					<tbody className='divide-y divide-gray-200'>
						<AnimatePresence mode='popLayout'>
							{filteredTasks.length > 0 ? (
								filteredTasks.map((task) => (
									<motion.tr
										key={task.id}
										layout
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										className='group hover:bg-gray-50'
									>
										<td className='py-5 px-8 text-sm font-medium text-[#101828]'>
											{task.title || 'Untitled'}
										</td>
										<td className='py-5 px-4 text-center'>
											<span
												className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${getStatusStyle(task.taskStatus)}`}
											>
												{task.taskStatus?.replace('_', ' ') || 'PENDING'}
											</span>
										</td>
										<td className='py-5 px-4 text-center'>
											<span
												className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase ${getPriorityStyle(task.taskPriority)}`}
											>
												<Flag
													size={10}
													fill='currentColor'
												/>
												{task.taskPriority || 'MEDIUM'}
											</span>
										</td>
										<td className='py-5 px-6 text-right relative'>
											<button
												onClick={() =>
													setOpenOptionsId(
														openOptionsId === task.id
															? null
															: (task.id ?? null),
													)
												}
												className='p-2 text-[#98A2B3] border rounded-lg bg-white shadow-sm hover:bg-gray-50'
											>
												<MoreVertical size={18} />
											</button>
											{openOptionsId === task.id && (
												<div className='absolute right-6 mt-2 w-32 bg-white border rounded-xl shadow-xl z-10 overflow-hidden text-left'>
													<button
														onClick={() => {
															setEditingTask(task);
															setIsModalOpen(true);
														}}
														className='w-full px-4 py-2 text-sm font-semibold hover:bg-gray-50 flex items-center gap-2'
													>
														<Edit2 size={14} /> Edit
													</button>
													<button
														onClick={() => task.id && handleDelete(task.id)}
														className='w-full px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2'
													>
														<Trash2 size={14} /> Delete
													</button>
												</div>
											)}
										</td>
									</motion.tr>
								))
							) : (
								<tr>
									<td
										colSpan={4}
										className='py-20 text-center text-gray-400 font-medium'
									>
										No tasks found for this project.
									</td>
								</tr>
							)}
						</AnimatePresence>
					</tbody>
				</table>
			</div>

			<NewTaskModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSubmit={handleFormSubmit}
				projectMembers={projectMembers}
			/>
		</div>
	);
}
=======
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

  // Use the ID from context instead of hardcoded string
  const currentUserId = realUser?.userId; 

  const loadData = useCallback(
    async (isSilent = false) => {
      if (!projectId || !currentUserId) return; // Wait for userId before loading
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
    [projectId, showOnlyMyTasks, currentUserId]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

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
        
        // If creating a new task and no assignees selected, assign to self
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
  
  const filteredTasks = hydratedTasks.filter((task) =>
    task.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        <table className="w-full text-left">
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
          <tbody className="divide-y divide-gray-100">
            {isLoading ? (
              <tr><td colSpan={7} className="py-10 text-center text-gray-400"><Loader2 className="animate-spin inline mr-2"/> Loading...</td></tr>
            ) : filteredTasks.map((task) => (
              <tr key={task.id} className="hover:bg-gray-50 transition-colors group">
                <td className="py-4 px-6 text-sm font-semibold text-[#101828]">{task.title}</td>
                
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-100 border border-white flex items-center justify-center text-[10px] font-bold text-gray-600 overflow-hidden">
                      {task.owner.avatar ? <img src={task.owner.avatar} alt=""/> : (task.owner.name?.charAt(0) || "?")}
                    </div>
                    <span className="text-xs font-medium text-gray-700">{task.owner.name}</span>
                  </div>
                </td>

                <td className="py-4 px-4">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border uppercase ${getStatusStyle(task.taskStatus)}`}>
                    {task.taskStatus?.replace("_", " ") || "TODO"}
                  </span>
                </td>

                <td className="py-4 px-4 text-xs font-medium text-gray-500">
                    {task.taskType === "PROJECT" ? "Project" : "Personal"}
                </td>

                <td className="py-4 px-4">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${getPriorityStyle(task.taskPriority)}`}>
                    <Flag size={10} fill="currentColor" /> {task.taskPriority || 'LOW'}
                  </span>
                </td>

                <td className="py-4 px-4 text-xs font-medium text-gray-600">
                   {task.deadline ? new Date(task.deadline).toLocaleDateString('en-GB') : '--/--/----'}
                </td>

                <td className="py-4 px-6 text-right relative">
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
>>>>>>> origin/chigozim-track
