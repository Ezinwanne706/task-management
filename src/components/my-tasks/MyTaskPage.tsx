'use client';
import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, ChevronDown, Filter } from 'lucide-react'; 
import toast, {Toaster} from 'react-hot-toast';
import CreateTaskModal from '@/components/dashboard/create-task/CreateTaskModal';
import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
import TaskTable from '@/components/my-tasks/TaskTable'; 

interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  status: string;
  type: string;
  completed: boolean;
}

export default function MyTasksPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
  const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);
  const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
  const [showCompleted, setShowCompleted] = useState(true);

  useEffect(() => {
    try {
      const storedTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      console.log('Loaded tasks from localStorage in MyTasksPage:', storedTasks);
      setTasks(storedTasks);
    } catch (error) {
      console.error('Error loading tasks from localStorage:', error);
      setTasks([]);
    }
  }, []);

  const handleCreateTask = (taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      id: Date.now().toString(),
      ...taskData,
    };
    const existingTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    const updatedTasks = [...existingTasks, newTask];
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    setTasks(updatedTasks);
    toast.success('Task created successfully!');
    setIsModalOpen(false);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleUpdateTask = (taskData: Omit<Task, 'id'>) => {
    if (!editingTask) return;
    const updatedTask: Task = {
      ...editingTask,
      ...taskData,
    };
    const updatedTasks = tasks.map(task => task.id === editingTask.id ? updatedTask : task);
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    toast.success('Task updated successfully!');
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleDelete = (id: string) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    toast.success('Task deleted successfully!');
    setOpenMenuId(null);
  };

  const handleToggleCompleted = (id: string) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    toast.success('Task completion updated!');
  };

  const toggleMenu = (id: string | null) => {
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const toggleThisWeeksExpansion = () => {
    setThisWeeksExpanded(!thisWeeksExpanded);
  };

  const toggleOtherTasksExpansion = () => {
    setOtherTasksExpanded(!otherTasksExpanded);
  };

  const updateTaskStatusIfOverdue = (task: Task) => {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    if (dueDate < today && task.status !== 'Completed') {
      return { ...task, status: 'Overdue' };
    }
    return task;
  };

  const getThisWeeksTasks = (tasks: Task[]) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); 
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); 

    return tasks.filter(task => {
      const dueDate = new Date(task.dueDate);
      return dueDate >= startOfWeek && dueDate <= endOfWeek;
    }).map(updateTaskStatusIfOverdue).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  };

  const getOtherTasks = (tasks: Task[]) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    return tasks.filter(task => {
      const dueDate = new Date(task.dueDate);
      return dueDate < startOfWeek || dueDate > endOfWeek;
    }).map(updateTaskStatusIfOverdue).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  };

  const handleToggleAllCompletedThisWeek = () => {
    const thisWeeksTaskIds = getThisWeeksTasks(tasks).map(task => task.id);
    const allCompleted = thisWeeksTaskIds.every(id => tasks.find(t => t.id === id)?.completed);
    const updatedTasks = tasks.map(task =>
      thisWeeksTaskIds.includes(task.id) ? { ...task, completed: !allCompleted } : task
    );
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    toast.success(`All This Week's Tasks ${!allCompleted ? 'completed' : 'uncompleted'}!`);
  };

  const handleToggleAllCompletedOther = () => {
    const otherTaskIds = getOtherTasks(tasks).map(task => task.id);
    const allCompleted = otherTaskIds.every(id => tasks.find(t => t.id === id)?.completed);
    const updatedTasks = tasks.map(task =>
      otherTaskIds.includes(task.id) ? { ...task, completed: !allCompleted } : task
    );
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
    toast.success(`All Other Tasks ${!allCompleted ? 'completed' : 'uncompleted'}!`);
  };

  const allModifiedTasks = tasks.map(updateTaskStatusIfOverdue);

  const filteredTasks = allModifiedTasks.filter(task => {
    if (taskType !== 'all' && task.type !== taskType) return false;
    if (!showCompleted && task.completed) return false;
    return true;
  });

  const thisWeeksTasks = getThisWeeksTasks(filteredTasks);
  const otherTasks = getOtherTasks(filteredTasks);

  const progress = {
    total: allModifiedTasks.length,
    toDo: allModifiedTasks.filter(t => t.status === 'To-Do').length,
    inProgress: allModifiedTasks.filter(t => t.status === 'In Progress').length,
    completed: allModifiedTasks.filter(t => t.status === 'Completed').length,
  };

  const tasksCreated = allModifiedTasks.length;
  const overdueTasks = allModifiedTasks.filter(t => t.status === 'Overdue').length;
  const completedTasks = progress.completed;

  const progressPercentage = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;

  const handleViewAnalytics = () => {
    toast.success('Detailed Analytics feature coming soon!');
  };

  return (
    
    <div className="h-screen bg-gray-50">
      <Toaster />  
      <CreateTaskModal
        isOpen={isModalOpen}
        onCloseAction={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onCreateTaskAction={editingTask ? handleUpdateTask : handleCreateTask}
        initialTask={editingTask}
      />
      
      <div className="flex flex-col lg:flex-row gap-0 h-full">
        
        <div className="lg:flex-[3] flex flex-col h-full">
          
          <header>
            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-4">
             
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src="/Group.svg"
                    alt="Logo"
                    width={32}
                    height={32}
                    priority
                  />
                  <h1 className="text-xl font-bold text-gray-800 sm:text-2xl md:text-3xl">My Tasks</h1>
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center gap-4">
                  
                  <div className="flex overflow-x-auto scrollbar-hide p-1 max-w-xs">
                    <button
                      onClick={() => setTaskType('all')}
                      className={`px-3 py-1 rounded transition-colors whitespace-nowrap hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setTaskType('personal')}
                      className={`px-3 py-1 rounded transition-colors whitespace-nowrap hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
                    >
                      Personal
                    </button>
                    <button
                      onClick={() => setTaskType('project')}
                      className={`px-3 py-1 rounded transition-colors whitespace-nowrap hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
                    >
                      Project
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  
                 <button
                    className="inline-flex items-center gap-2 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <Image
                      src="/sort.svg" 
                      alt="sort"
                      width={16}
                      height={16}
                    />
                    Filter
                    <ChevronDown size={16} />
                  </button>
                  <button
                    onClick={() => {
                      setEditingTask(null);
                      setIsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <Plus size={16} />
                    New Task
                  </button>
                </div>
              </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 overflow-y-auto">
            <main>
              {filteredTasks.length === 0 ? (
                
                <div className="text-center py-12">
                  <Image
                    src="/not-found.svg" 
                    alt="No tasks found"
                    width={200}
                    height={200}
                    className="mx-auto mb-6"
                  />
                  <p className="text-xl text-black">You don't have any tasks yet</p>
                  <p className="text-gray-500 mt-2">Your tasks will appear once you create them</p>
                </div>
              ) : (
                <>
                  {/* This Week's Tasks Collapsible Section */}
                  {thisWeeksTasks.length > 0 && (
                    <TaskTable
                    icon="/Rectangle 1896-2.svg"
                      iconSize= {6}
              
                      title="This Week's To-Do"
                      tasks={thisWeeksTasks}
                      isExpanded={thisWeeksExpanded}
                      onToggleExpansion={toggleThisWeeksExpansion}
                      openMenuId={openMenuId}
                      onToggleMenu={toggleMenu}
                      onEditTask={handleEditTask}
                      onDeleteTask={handleDelete}
                      onToggleCompleted={handleToggleCompleted}
                      onToggleAllCompleted={handleToggleAllCompletedThisWeek} // NEW: Added prop
                    />
                  )}

                  {/* Other Tasks Collapsible Section */}
                  {otherTasks.length > 0 && (
                    <TaskTable
                      icon="/Rectangle 1896.svg"
                      iconSize= {6}
                      title="Other Tasks"
                      tasks={otherTasks}
                      isExpanded={otherTasksExpanded}
                      onToggleExpansion={toggleOtherTasksExpansion}
                      openMenuId={openMenuId}
                      onToggleMenu={toggleMenu}
                      onEditTask={handleEditTask}
                      onDeleteTask={handleDelete}
                      onToggleCompleted={handleToggleCompleted}
                      onToggleAllCompleted={handleToggleAllCompletedOther} 
                    />
                  )}
                </>
              )}
            </main>
          </div>
        </div>

        {/* Right Side: Sidebar */}
        <aside className="lg:flex-[1] h-full">
          <TaskSidebar
            tasksCreated={tasksCreated}
            overdueTasks={overdueTasks}
            completedTasks={completedTasks}
            progressPercentage={progressPercentage}
            onViewAnalytics={handleViewAnalytics}
          />
        </aside>
      </div>
    </div>
  );
}