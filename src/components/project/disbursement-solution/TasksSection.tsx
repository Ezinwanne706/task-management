'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ListTodo,
    ChevronDown,
    Plus,
    MoreVertical,
    Flag,
    Trash2,
    Edit2,
    Search,
    X,
    Loader2
} from 'lucide-react';

import { useToast } from '@/components/ui/toast';
import NewTaskModal from '../project/NewTaskModal';
import Image from 'next/image';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import { useProjects } from '@/context/ProjectContext';
import { usePathname } from 'next/navigation';

// API Actions
import { createTaskAction, CreateTaskPayload } from '@/actions/tasks/createTask';
import { deleteTaskAction } from '@/actions/tasks/deleteTask';
import { updateTaskAction } from '@/actions/tasks/updateTask';
import { getTasksAction } from '@/actions/tasks/getTask';
import { assignTaskAction } from '@/actions/tasks/assignTask';
import { Task } from '@/utils/types';

interface TasksSectionProps {
    projectId: string;
    projectMembers?: any[]; 
}

export default function TasksSection({ projectId, projectMembers = [] }: TasksSectionProps) {
    const { updateProjectProgress } = useProjects();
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

    const previousProgressRef = useRef({ projectId, progress: 0 });

    const loadTasks = useCallback(async () => {
        if (!projectId) return;
        setIsLoading(true);
        try {
            const response = await getTasksAction({ 
                projectId: projectId, 
                pageSize: 100 
            });

            if (response?.success) {
                setTasks(response.data);
            } else {
                showToast(response.error || "Failed to sync tasks", "error");
            }
        } catch (error) {
            console.error("Task fetch error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [projectId, showToast]);

    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    useEffect(() => {
        if (!projectId || tasks.length === 0) return;
        const total = tasks.length;
        const completed = tasks.filter(t => t.taskStatus === 'COMPLETED').length;
        const progress = Math.round((completed / total) * 100);

        if (previousProgressRef.current.progress !== progress) {
            previousProgressRef.current = { projectId, progress };
            // Ensure this function exists in your ProjectContext
            if (updateProjectProgress) {
                updateProjectProgress(projectId, progress, {
                    total,
                    completed,
                    ongoing: tasks.filter(t => t.taskStatus === 'IN_PROGRESS').length,
                    dueSoon: 0
                });
            }
        }
    }, [tasks, projectId, updateProjectProgress]);

    // UPDATED: Submit handler now receives selectedUserIds from the Modal
    const handleFormSubmit = async (data: CreateTaskPayload, selectedUserIds: string[]) => {
        try {
            const payload: CreateTaskPayload = {
                ...data,
                projectId: projectId,
                taskType: 'PROJECT', // Changed from PERSONAL to PROJECT
            };

            let res;
            if (editingTask) {
                res = await updateTaskAction(editingTask.id, payload);
            } else {
                res = await createTaskAction(payload);
            }

            if (res?.success) {
                // If the user selected members, trigger the assignment action
                if (selectedUserIds.length > 0) {
                    await assignTaskAction(res.data.id, selectedUserIds, pathname);
                }
                
                showToast(editingTask ? 'Task updated' : 'Task created and assigned', 'success');
                
                // Allow a small delay for DB synchronization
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
        const res = await deleteTaskAction(id);
        if (res.success) {
            setTasks(prev => prev.filter(t => t.id !== id));
            showToast('Task deleted', 'success');
            setOpenOptionsId(null);
        }
    };

    const filteredTasks = tasks.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'COMPLETED': return 'bg-[#ECFDF3] text-[#027A48]';
            case 'IN_PROGRESS': return 'bg-[#EFF8FF] text-[#175CD3]';
            default: return 'bg-[#F2F4F7] text-[#344054]';
        }
    };

    const getPriorityStyle = (priority: string) => {
        switch (priority) {
            case 'HIGH': return 'text-[#D92D20] bg-[#FFF1F0] border-[#FEE2E2]';
            case 'MEDIUM': return 'text-[#B54708] bg-[#FFFAEB] border-[#FEF0C7]';
            default: return 'text-[#027A48] bg-[#ECFDF3] border-[#D1FADF]';
        }
    };

    if (isLoading && tasks.length === 0) {
        return (
            <div className="p-20 flex flex-col items-center justify-center bg-white rounded-xl border">
                <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
                <p className="text-sm text-gray-500 font-bold">Syncing project tasks...</p>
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
                        <div className={`relative transition-all duration-300 ${isSearchExpanded ? 'w-full sm:w-64' : 'w-auto'}`}>
                            {!isSearchExpanded ? (
                                <button onClick={() => setIsSearchExpanded(true)} className='flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-[#344054]'>
                                    <Search size={18} />
                                    Filter
                                </button>
                            ) : (
                                <div className='relative flex items-center'>
                                    <Search className='absolute left-3 text-[#667085]' size={16} />
                                    <input autoFocus type='text' placeholder='Search...' value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className='w-full pl-9 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none' />
                                    <button onClick={() => { setIsSearchExpanded(false); setSearchQuery(''); }} className='absolute right-2 text-[#667085]'><X size={14} /></button>
                                </div>
                            )}
                        </div>

                        <button onClick={() => { setEditingTask(null); setIsModalOpen(true); }} className='flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold shrink-0 active:scale-95 transition-all'>
                            <Plus size={18} /> New Task
                        </button>
                    </div>
                </div>

                <div className='flex gap-8'>
                    {['all', 'my'].map((tab) => (
                        <button key={tab} onClick={() => setActiveTab(tab as any)} className={`pb-4 text-sm font-semibold transition-all relative ${activeTab === tab ? 'text-[#3B82F6]' : 'text-[#667085]'}`}>
                            {tab === 'all' ? 'All Tasks' : 'My Tasks'}
                            {activeTab === tab && <motion.div layoutId='activeTab' className='absolute bottom-0 left-0 w-full h-0.5 bg-[#3B82F6]' />}
                        </button>
                    ))}
                </div>
            </div>

            <div className='overflow-x-auto'>
                <table className='w-full text-left border-t border-gray-200'>
                    <thead className='bg-[#F9FAFB]'>
                        <tr className='text-[#667085] text-xs font-semibold uppercase'>
                            <th className="py-4 px-8">Task Title</th>
                            <th className='py-4 px-4 text-center'>Status</th>
                            <th className='py-4 px-4 text-center'>Priority</th>
                            <th className='py-4 px-6 text-right'>Actions</th>
                        </tr>
                    </thead>
                    <tbody className='divide-y divide-gray-200'>
                        <AnimatePresence mode='popLayout'>
                            {filteredTasks.length > 0 ? (
                                filteredTasks.map((task) => (
                                    <motion.tr key={task.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className='group hover:bg-gray-50'>
                                        <td className="py-5 px-8 text-sm font-medium text-[#101828]">{task.title}</td>
                                        <td className='py-5 px-4 text-center'>
                                            <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${getStatusStyle(task.taskStatus)}`}>
                                                {task.taskStatus.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className='py-5 px-4 text-center'>
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase ${getPriorityStyle(task.taskPriority)}`}>
                                                <Flag size={10} fill='currentColor' />
                                                {task.taskPriority}
                                            </span>
                                        </td>
                                        <td className='py-5 px-6 text-right relative'>
                                            <button onClick={() => setOpenOptionsId(openOptionsId === task.id ? null : task.id)} className='p-2 text-[#98A2B3] border rounded-lg bg-white shadow-sm hover:bg-gray-50'>
                                                <MoreVertical size={18} />
                                            </button>
                                            {openOptionsId === task.id && (
                                                <div className='absolute right-6 mt-2 w-32 bg-white border rounded-xl shadow-xl z-10 overflow-hidden text-left'>
                                                    <button onClick={() => { setEditingTask(task); setIsModalOpen(true); }} className='w-full px-4 py-2 text-sm font-semibold hover:bg-gray-50 flex items-center gap-2'>
                                                        <Edit2 size={14} /> Edit
                                                    </button>
                                                    <button onClick={() => handleDelete(task.id)} className='w-full px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2'>
                                                        <Trash2 size={14} /> Delete
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr><td colSpan={4} className="py-20 text-center text-gray-400 font-medium">No tasks found for this project.</td></tr>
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