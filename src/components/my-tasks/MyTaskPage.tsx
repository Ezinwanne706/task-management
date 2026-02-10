'use client';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, ChevronDown, Filter } from 'lucide-react'; 
import toast, { Toaster } from 'react-hot-toast';
import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
import TaskTable from '@/components/my-tasks/TaskTable'; 

// Updated Interface to include 'completed' as required by your Modal
interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  status: 'To-Do' | 'In Progress' | 'Completed' | 'Overdue';
  type: string;
  completed: boolean; 
}

export default function MyTasksPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
  const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
  const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('tasks') || '[]');
    // Ensure legacy tasks from localStorage get a 'completed' property if missing
    const migratedTasks = stored.map((t: any) => ({
      ...t,
      completed: t.completed ?? t.status === 'Completed'
    }));
    setTasks(migratedTasks);
  }, []);

  const saveAndSetTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('tasks', JSON.stringify(newTasks));
  };

  const getDerivedStatus = (task: Task): Task['status'] => {
    if (task.status === 'Completed') return 'Completed';
    const isPastDue = new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
    return isPastDue ? 'Overdue' : task.status;
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleToggleStatus = (id: string) => {
    const updated = tasks.map(t => {
      if (t.id === id) {
        const isNowCompleted = t.status !== 'Completed';
        return { 
          ...t, 
          status: (isNowCompleted ? 'Completed' : 'To-Do') as Task['status'],
          completed: isNowCompleted 
        };
      }
      return t;
    });
    saveAndSetTasks(updated);
    toast.success('Status updated');
  };

  const processedTasks = tasks.map(t => ({ ...t, status: getDerivedStatus(t) }));
  
  // LOGIC: 'personal' and 'project' act as a "Zero State" view
  const filtered = taskType === 'all' ? processedTasks : [];

  const thisWeeksTasks = filtered.filter(t => {
    const d = new Date(t.dueDate);
    const today = new Date();
    const start = new Date(today.setDate(today.getDate() - today.getDay()));
    const end = new Date(today.setDate(today.getDate() + 6));
    return d >= start && d <= end;
  });

  const otherTasks = filtered.filter(t => !thisWeeksTasks.find(tw => tw.id === t.id));

  const tasksCreated = tasks.length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const overdueCount = processedTasks.filter(t => t.status === 'Overdue').length;
  const progressPercentage = tasksCreated > 0 ? Math.round((completedCount / tasksCreated) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row overflow-hidden">
      <Toaster />
      <CreateTaskModal
        isOpen={isModalOpen}
        onCloseAction={() => { setIsModalOpen(false); setEditingTask(null); }}
        onCreateTaskAction={(data: any) => {
          if (editingTask) {
            saveAndSetTasks(tasks.map(t => t.id === editingTask.id ? { ...editingTask, ...data, completed: data.status === 'Completed' } : t));
          } else {
            const newTask: Task = { 
              id: Date.now().toString(), 
              ...data, 
              completed: data.status === 'Completed' 
            };
            saveAndSetTasks([...tasks, newTask]);
          }
          setIsModalOpen(false);
          setTaskType('all');
        }}
        initialTask={editingTask}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <header className="bg-white px-4 sm:px-8 py-6 shadow-sm sm:shadow-none">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <Image src="/Group.svg" alt="Logo" width={32} height={32} />
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">My Tasks</h1>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <nav className="flex gap-6 w-full sm:w-auto overflow-x-auto no-scrollbar">
                {['all', 'personal', 'project'].map(type => (
                  <button
                    key={type}
                    onClick={() => setTaskType(type as any)}
                    className={`pb-2 capitalize text-sm font-bold transition-all whitespace-nowrap ${
                      taskType === type 
                        ? 'text-blue-600 border-b-2 border-blue-600' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </nav>
              <div className="flex gap-3 w-full sm:w-auto">
                <button className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors">
                  <Filter size={16}/> Filter
                </button>
                <button 
                  onClick={() => { setEditingTask(null); setIsModalOpen(true); }} 
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-black text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95"
                >
                  <Plus size={16}/>New Task
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1 flex flex-col">
          {filtered.length > 0 ? (
            <div className="space-y-2">
              <TaskTable
                title="This Week's To-Do"
                icon="/Rectangle 1896.svg"
                iconSize={6}
                tasks={thisWeeksTasks}
                isExpanded={thisWeeksExpanded}
                onToggleExpansion={() => setThisWeeksExpanded(!thisWeeksExpanded)}
                onToggleCompleted={handleToggleStatus}
                onEditTask={handleEditTask}
                onDeleteTask={(id) => saveAndSetTasks(tasks.filter(t => t.id !== id))}
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
              />
              <TaskTable
                title="Other Tasks"
                icon="/Rectangle 1896-2.svg"
                iconSize={6}
                tasks={otherTasks}
                isExpanded={otherTasksExpanded}
                onToggleExpansion={() => setOtherTasksExpanded(!otherTasksExpanded)}
                onToggleCompleted={handleToggleStatus}
                onEditTask={handleEditTask}
                onDeleteTask={(id) => saveAndSetTasks(tasks.filter(t => t.id !== id))}
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
              <div className="mb-6">
                <Image 
                  src="/Group 1000004278.svg" 
                  alt="No tasks" 
                  width={280} 
                  height={280} 
                  priority
                />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">No tasks yet</h2>
              <p className="text-gray-500 mb-8 max-w-xs">
                You haven't created any tasks yet. Start by clicking the button below!
              </p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all"
              >
                <Plus size={20}/> Create Your First Task
              </button>
            </div>
          )}
        </main>
      </div>

      <div className="w-full lg:w-80 shrink-0 bg-white shadow-2xl lg:shadow-none">
        <TaskSidebar
          tasksCreated={tasksCreated}
          overdueTasks={overdueCount}
          completedTasks={completedCount}
          progressPercentage={progressPercentage}
          onViewAnalytics={() => toast.success('Analytics coming soon!')}
        />
      </div>
    </div>
  );
}