'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, Search, X, ListFilter, Loader2 } from 'lucide-react'; 
import { useToast } from '@/components/ui/toast'; 
import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
import TaskTable from '@/components/my-tasks/TaskTable'; 
import { Task, ApiResponse } from '@/utils/types';
import { fetchData } from '@/utils/fetchData';
import { CreateTaskPayload } from '@/actions/tasks/createTask';

export default function MyTasksPage() {
  const { showToast } = useToast(); 
  
  // -- State --
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false); 
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

  const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
  const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

  // 1. FETCH ALL TASKS 
  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const response = await fetchData<ApiResponse<Task[]>>('/api/v1/tasks', {
        method: 'GET',
        skipCurrentDayFilter: true 
      });
      
      if (response) {
        setTasks(response.data || []);
      }
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Enable fetch on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  // 2. CREATE / UPDATE HANDLER 
  const handleCreateOrUpdateTask = async (data: CreateTaskPayload) => {
    setIsSaving(true);
    try {
      const isEditing = !!editingTask;
      const url = isEditing ? `/api/v1/tasks/${editingTask.id}` : '/api/v1/tasks';
      const method = isEditing ? 'PATCH' : 'POST';

      // --- LOGIC: CALCULATE OVERDUE (DEADLINE + 1 DAY) ---
      const deadlineDate = new Date(data.deadline);
      const overdueDate = new Date(deadlineDate);
      overdueDate.setDate(deadlineDate.getDate() + 1);

      // --- SANITIZE PAYLOAD ---
      // We create a flexible payload to remove keys that might trigger 500 errors
      const payload: any = {
        ...data,
        taskPriority: (data.taskPriority as string) === 'MID' ? 'MEDIUM' : data.taskPriority,
        overdue: overdueDate.toISOString()
      };

      // Fix for 500 error: Remove null projectId (Databases often reject 'null' strings)
      if (!payload.projectId) {
        delete payload.projectId;
      }

      // Fix for 500 error: Remove empty assignee arrays if not used
      if (Array.isArray(payload.assigneeIds) && payload.assigneeIds.length === 0) {
        delete payload.assigneeIds;
      }

      const response = await fetchData<ApiResponse<Task>>(url, {
        method,
        body: JSON.stringify(payload),
      });

      if (response) {
        showToast(response.message || (isEditing ? "Task updated" : "Task created"), 'success');

        if (isEditing) {
          setTasks(prev => prev.map(t => t.id === editingTask.id ? response.data : t));
        } else {
          setTasks(prev => [response.data, ...prev]);
        }
        
        setIsModalOpen(false);
        setEditingTask(null);
      }
    } catch (error: any) {
      // Improved error reporting for 500s
      const errorMsg = error.message.includes('500') 
        ? "Server Error: Check if all required fields are filled." 
        : error.message;
      showToast(errorMsg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // 3. DELETE HANDLER
  const handleDeleteTask = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this task?");
    if (!confirmed) return;

    setIsProcessingId(id);
    try {
      const response = await fetchData<ApiResponse<null>>(`/api/v1/tasks/${id}`, { 
        method: 'DELETE' 
      });
      
      setTasks(prev => prev.filter(t => t.id !== id));
      
      if (response?.message) {
        showToast(response.message, 'success');
      }
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setIsProcessingId(null);
    }
  };

  // 4. TOGGLE STATUS
  const handleToggleStatus = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    setIsProcessingId(id);
    try {
      const newStatus = task.taskStatus === 'COMPLETE' ? 'TO_DO' : 'COMPLETE';
      const response = await fetchData<ApiResponse<Task>>(`/api/v1/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ taskStatus: newStatus })
      });
      
      if (response) {
        setTasks(prev => prev.map(t => t.id === id ? response.data : t));
        showToast(response.message, 'success');
      }
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setIsProcessingId(null);
    }
  };

  // -- Filter & Grouping Logic --
  const filtered = tasks.filter(t => {
    const matchesType = taskType === 'all' || t.taskType?.toLowerCase() === taskType;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const thisWeeksTasks = filtered.filter(t => {
    if (!t.deadline) return false;
    const d = new Date(t.deadline);
    const today = new Date();
    const start = new Date(today.setDate(today.getDate() - today.getDay()));
    const end = new Date(today.setDate(today.getDate() + 6));
    return d >= start && d <= end;
  });

  const otherTasks = filtered.filter(t => !thisWeeksTasks.find(tw => tw.id === t.id));

  // -- Sidebar Stats --
  const tasksCreated = tasks.length;
  const completedCount = tasks.filter(t => t.taskStatus === 'COMPLETE').length;
  const progressPercentage = tasksCreated > 0 ? Math.round((completedCount / tasksCreated) * 100) : 0;

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row overflow-hidden">
      
      <CreateTaskModal
        isOpen={isModalOpen}
        onCloseAction={() => { if(!isSaving) { setIsModalOpen(false); setEditingTask(null); } }}
        onCreateTaskAction={handleCreateOrUpdateTask}
        initialTask={editingTask}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <header className="px-4 sm:px-8 py-6 bg-white lg:bg-transparent">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <Image src="/Group.svg" alt="Logo" width={32} height={32} />
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">My Tasks</h1>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <nav className="flex gap-6 w-full sm:w-auto">
                {['all', 'personal', 'project'].map(type => (
                  <button
                    key={type}
                    onClick={() => setTaskType(type as any)}
                    className={`pb-2 capitalize text-sm font-bold transition-all ${
                      taskType === type ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </nav>

              <div className="flex gap-3 w-full sm:w-auto items-center">
                {isSearchOpen ? (
                  <div className="relative flex-1 sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-xl text-sm outline-none ring-2 ring-transparent focus:ring-blue-500/20"
                    />
                    <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button onClick={() => setIsSearchOpen(true)} className="flex-1 sm:flex-none inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold border border-gray-100 shadow-sm">
                    <ListFilter size={20} /> <span>Filter</span>
                  </button>
                )}
                
                <button 
                  disabled={isSaving}
                  onClick={() => { setEditingTask(null); setIsModalOpen(true); }} 
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-black text-white hover:bg-gray-800 transition-all"
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16}/>}
                  {isSaving ? 'Saving...' : 'New Task'}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1">
          {filtered.length > 0 ? (
            <div className="space-y-2">
              <TaskTable
                title="This Week's To-Do"
                tasks={thisWeeksTasks}
                isExpanded={thisWeeksExpanded}
                onToggleExpansion={() => setThisWeeksExpanded(!thisWeeksExpanded)}
                onToggleCompleted={handleToggleStatus}
                onEditTask={(task) => { setEditingTask(task); setIsModalOpen(true); }}
                onDeleteTask={handleDeleteTask} 
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
                isProcessingId={isProcessingId}
              />
              <TaskTable
                title="Other Tasks"
                tasks={otherTasks}
                isExpanded={otherTasksExpanded}
                onToggleExpansion={() => setOtherTasksExpanded(!otherTasksExpanded)}
                onToggleCompleted={handleToggleStatus}
                onEditTask={(task) => { setEditingTask(task); setIsModalOpen(true); }}
                onDeleteTask={handleDeleteTask} 
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
                isProcessingId={isProcessingId}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Image 
                src="/not-found.svg" 
                alt="No tasks" 
                width={200} 
                height={200} 
                priority 
                style={{ height: 'auto', width: 'auto' }}
              />
              <h2 className="text-xl font-bold mt-4">No tasks found</h2>
              <p className="text-gray-500">Get started by creating a new task!</p>
            </div>
          )}
        </main>
      </div>

      <div className="w-full lg:w-80 shrink-0 bg-white border-l border-gray-100">
        <TaskSidebar
          tasksCreated={tasksCreated}
          overdueTasks={tasks.filter(t => t.taskStatus === 'OVERDUE').length}
          completedTasks={completedCount}
          progressPercentage={progressPercentage}
        />
      </div>
    </div>
  );
}