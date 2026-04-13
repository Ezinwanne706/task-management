'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import { Plus, Search, X, ListFilter, Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'; 
import { useToast } from '@/components/ui/toast'; 
import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
import TaskTable from '@/components/my-tasks/TaskTable'; 
import { Task } from '@/utils/types';

// --- Actions ---
import { createTaskAction, CreateTaskPayload } from '@/actions/tasks/createTask';
import { deleteTaskAction } from '@/actions/tasks/deleteTask';
import { updateTaskAction } from '@/actions/tasks/updateTask';
import { updateTaskStatusAction } from '@/actions/tasks/updateTaskStatus';
import { getTasksAction } from '@/actions/tasks/getTask';

/**
 * Internal Delete Confirmation Modal Component
 */
function DeleteTaskModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  isLoading 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
  isLoading: boolean;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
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
  
  // -- State --
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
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

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // 1. FETCH ALL TASKS
  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const result = await getTasksAction({ pageSize: 100 });
      if (result.success) {
        setTasks(result.data);
      } else {
        throw new Error(result.error || "Failed to load tasks");
      }
    } catch (error: any) {
      showToast(error.message || "Failed to load tasks", 'error');
      setTasks([]); 
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    return () => setTasks([]);
  }, []);

  // 2. CREATE / UPDATE HANDLER
  const handleCreateOrUpdateTask = async (data: CreateTaskPayload) => {
    setIsSaving(true);
    try {
      const isEditing = !!editingTask;
      const mappedData = {
        ...data,
        taskPriority: (data.taskPriority as string) === 'MID' ? 'MEDIUM' : data.taskPriority,
      };

      const response = isEditing && editingTask.id 
        ? await updateTaskAction(editingTask.id, mappedData) 
        : await createTaskAction(mappedData);

      if (response?.data) {
        showToast(response.message || (isEditing ? "Task updated" : "Task created"), 'success');
        fetchTasks(); 
        setIsModalOpen(false);
        setEditingTask(null);
      }
    } catch (error: any) {
      showToast(error.message || "Operation failed", 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // 3. DELETE HANDLER
  const handleDeleteTask = (id: string) => {
    setTaskToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setIsProcessingId(taskToDelete);
    try {
      await deleteTaskAction(taskToDelete);
      showToast("Task deleted", 'success');
      fetchTasks();
      setIsDeleteModalOpen(false);
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setIsProcessingId(null);
      setTaskToDelete(null);
    }
  };

  // 4. TOGGLE STATUS
  const handleToggleStatus = async (id: string) => {
    const task = tasks.find(t => t && t.id === id);
    if (!task) return;
    setIsProcessingId(id);
    try {
      const newStatus = task.taskStatus === 'COMPLETED' ? 'TO_DO' : 'COMPLETED';
      await updateTaskStatusAction(id, newStatus);
      fetchTasks();
      showToast("Status updated", 'success');
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setIsProcessingId(null);
    }
  };

  // 5. MEMOIZED FILTERS, SORTING, GROUPING & PAGINATION
  const { 
    thisWeeksTasks, 
    otherTasks, 
    totalPages, 
    totalThisWeekCount, 
    totalOthersCount 
  } = useMemo(() => {
    const safeTasks = Array.isArray(tasks) ? tasks : [];

    const filteredResults = safeTasks.filter(t => {
      if (!t || !t.title) return false;
      const matchesType = taskType === 'all' || t.taskType?.toLowerCase() === taskType;
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });

    const sortedResults = [...filteredResults].sort((a, b) => {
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

    // Global Totals for logic and badges
    const globalWeekly = sortedResults.filter(t => {
        if (!t.deadline) return false;
        const d = new Date(t.deadline);
        return d >= startOfWeek && d <= endOfWeek;
    });
    const globalOthers = sortedResults.filter(t => !globalWeekly.some(w => w.id === t.id));

    // Pagination
    const totalPagesCount = Math.ceil(sortedResults.length / ITEMS_PER_PAGE) || 1;
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginatedMatched = sortedResults.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    const pageWeekly = paginatedMatched.filter(t => globalWeekly.some(gw => gw.id === t.id));
    const pageOthers = paginatedMatched.filter(t => globalOthers.some(go => go.id === t.id));

    return { 
      thisWeeksTasks: pageWeekly, 
      otherTasks: pageOthers, 
      totalPages: totalPagesCount,
      totalThisWeekCount: globalWeekly.length, 
      totalOthersCount: globalOthers.length    
    };
  }, [tasks, taskType, searchQuery, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [taskType, searchQuery]);

  const tasksCreated = Array.isArray(tasks) ? tasks.length : 0;
  const completedCount = Array.isArray(tasks) ? tasks.filter(t => t?.taskStatus === 'COMPLETED').length : 0;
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

      <DeleteTaskModal 
        isOpen={isDeleteModalOpen}
        onClose={() => { setIsDeleteModalOpen(false); setTaskToDelete(null); }}
        onConfirm={confirmDeleteTask}
        isLoading={!!isProcessingId}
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
                      autoFocus
                      type="text"
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                    <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                      <X size={16} className="text-gray-400" />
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
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-black text-white hover:bg-gray-800 transition-all shadow-md"
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16}/>}
                  {isSaving ? 'Saving...' : 'New Task'}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1">
          {(thisWeeksTasks.length > 0 || otherTasks.length > 0) ? (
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
              />

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 py-4 bg-white rounded-xl shadow-sm border border-gray-100 mt-8">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <span className="text-sm font-bold text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
               <Image src="/not-found.svg" alt="No tasks" width={280} height={280} priority />
               <h2 className="text-xl font-bold text-gray-800 mb-2">
                 {searchQuery ? 'No results found' : 'No tasks yet'}
               </h2>
               <p className="text-gray-500 mb-8 max-w-xs">
                 {searchQuery ? `No tasks matching "${searchQuery}".` : "Start by creating a task!"}
               </p>
             </div>
          )}
        </main>
      </div>

      <div className="w-full lg:w-80 shrink-0 bg-white border-l border-gray-100">
        <TaskSidebar
          tasksCreated={tasksCreated}
          overdueTasks={Array.isArray(tasks) ? tasks.filter(t => t?.taskStatus === 'OVERDUE').length : 0}
          completedTasks={completedCount}
          progressPercentage={progressPercentage}
        />
      </div>
    </div>
  );
}



// 'use client';
// import React, { useState, useEffect, useRef } from 'react';
// import Image from 'next/image';
// import { useSearchParams, useRouter } from 'next/navigation'; // Added for routing
// import { Plus, Search, X, ListFilter, ChevronDown, Loader2 } from 'lucide-react'; 
// import { useToast } from '@/components/ui/toast'; 
// import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
// import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
// import TaskTable, {Task} from '@/components/my-tasks/TaskTable'; 

// const simulateApi = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));

// export default function MyTasksPage() {
//   const { showToast } = useToast(); 
//   const searchParams = useSearchParams(); // Hook to read URL params
//   const router = useRouter(); // Hook to clean up URL
  
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [editingTask, setEditingTask] = useState<Task | null>(null);
//   const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
//   const [isSaving, setIsSaving] = useState(false);
//   const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

//   const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
//   const [isSearchOpen, setIsSearchOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const searchInputRef = useRef<HTMLInputElement>(null);

//   const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
//   const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

//   // --- NEW: Effect to handle auto-opening modal from Sidebar redirect ---
//   useEffect(() => {
//     const action = searchParams.get('action');
//     if (action === 'create') {
//       setEditingTask(null); // Ensure we aren't in edit mode
//       setIsModalOpen(true);

//       // Clean up the URL so the modal doesn't re-open on refresh
//       const params = new URLSearchParams(searchParams.toString());
//       params.delete('action');
//       router.replace(`/dashboard/my-tasks${params.toString() ? `?${params.toString()}` : ''}`);
//     }
//   }, [searchParams, router]);
//   // ----------------------------------------------------------------------

//   useEffect(() => {
//     const stored = JSON.parse(localStorage.getItem('tasks') || '[]');
//     const migratedTasks = stored.map((t: any) => ({
//       ...t,
//       completed: t.completed ?? t.status === 'Completed'
//     }));
//     setTasks(migratedTasks);
//   }, []);

//   useEffect(() => {
//     if (isSearchOpen) {
//       searchInputRef.current?.focus();
//     }
//   }, [isSearchOpen]);

//   const saveAndSetTasks = (newTasks: Task[]) => {
//     setTasks(newTasks);
//     localStorage.setItem('tasks', JSON.stringify(newTasks));
//   };

//   const handleToggleStatus = async (id: string) => {
//     setIsProcessingId(id);
//     await simulateApi(500);

//     const updated = tasks.map((t): Task => {
//       if (t.id === id) {
//         const isCurrentlyCompleted = t.status === 'Completed';
//         const newStatus = isCurrentlyCompleted 
//           ? (t.lastStatus || 'To-Do') 
//           : 'Completed';

//         return { 
//           ...t, 
//           status: newStatus as Task['status'],
//           lastStatus: isCurrentlyCompleted ? t.lastStatus : (t.status !== 'Completed' ? t.status : 'To-Do') as Task['lastStatus'],
//           completed: !isCurrentlyCompleted 
//         };
//       }
//       return t;
//     });

//     saveAndSetTasks(updated);
//     showToast('Status updated successfully', 'success');
//     setIsProcessingId(null);
//   };
  
//   const handleDeleteTask = async (id: string) => {
//     setIsProcessingId(id);
//     await simulateApi(600);

//     const updated = tasks.filter(t => t.id !== id);
//     saveAndSetTasks(updated);
//     showToast('Task deleted successfully', 'error');
//     setIsProcessingId(null);
//   };

//   const getDerivedStatus = (task: Task): Task['status'] => {
//     if (task.status === 'Completed') return 'Completed';
//     const isPastDue = new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
//     return isPastDue ? 'Overdue' : task.status;
//   };

//   const handleEditTask = (task: Task) => {
//     setEditingTask(task);
//     setIsModalOpen(true);
//     setOpenMenuId(null);
//   };

//   const processedTasks = tasks.map(t => ({ ...t, status: getDerivedStatus(t) }));
  
//   const filtered = processedTasks.filter(t => {
//     const matchesType = taskType === 'all' || t.type.toLowerCase() === taskType;
//     const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
//     return matchesType && matchesSearch;
//   });

//   const thisWeeksTasks = filtered.filter(t => {
//     const d = new Date(t.dueDate);
//     const today = new Date();
//     const start = new Date(today.setDate(today.getDate() - today.getDay()));
//     const end = new Date(today.setDate(today.getDate() + 6));
//     return d >= start && d <= end;
//   });

//   const otherTasks = filtered.filter(t => !thisWeeksTasks.find(tw => tw.id === t.id));

//   const tasksCreated = tasks.length;
//   const completedCount = tasks.filter(t => t.status === 'Completed').length;
//   const overdueCount = processedTasks.filter(t => t.status === 'Overdue').length;
//   const progressPercentage = tasksCreated > 0 ? Math.round((completedCount / tasksCreated) * 100) : 0;

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row overflow-hidden">
      
//       <CreateTaskModal
//         isOpen={isModalOpen}
//         onCloseAction={() => { if(!isSaving) { setIsModalOpen(false); setEditingTask(null); } }}
//         onCreateTaskAction={async (data: any) => {
//           setIsSaving(true);
//           await simulateApi(1000);

//           if (editingTask) {
//             saveAndSetTasks(tasks.map(t => t.id === editingTask.id ? { ...editingTask, ...data, completed: data.status === 'Completed' } : t));
//             showToast('Task updated successfully', 'success'); 
//           } else {
//             const newTask: Task = { 
//               id: Date.now().toString(), 
//               ...data, 
//               completed: data.status === 'Completed' 
//             };
//             saveAndSetTasks([...tasks, newTask]);
//             showToast('New task added!', 'success'); 
//           }
//           setIsSaving(false);
//           setIsModalOpen(false);
//           setTaskType('all');
//         }}
//         initialTask={editingTask}
//       />

//       <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
//         <header className="px-4 sm:px-8 py-6 shadow-sm sm:shadow-none bg-white lg:bg-transparent">
//           <div className="max-w-7xl mx-auto space-y-6">
//             <div id='tasks' className="flex items-center gap-3">
//               <Image src="/Group.svg" alt="Logo" width={32} height={32} />
//               <h1 className="text-2xl font-bold text-gray-800 tracking-tight">My Tasks</h1>
//             </div>
            
//             <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
//               <nav id='alltasks' className="flex gap-6 w-full sm:w-auto overflow-x-auto no-scrollbar">
//                 {['all', 'personal', 'project'].map(type => (
//                   <button
//                     key={type}
//                     onClick={() => setTaskType(type as any)}
//                     className={`pb-2 capitalize text-sm font-bold transition-all whitespace-nowrap ${
//                       taskType === type 
//                         ? 'text-blue-600 border-b-2 border-blue-600' 
//                         : 'text-gray-400 hover:text-gray-600'
//                     }`}
//                   >
//                     {type}
//                   </button>
//                 ))}
//               </nav>

//               <div className="flex gap-3 w-full sm:w-auto items-center">
//                 {isSearchOpen ? (
//                   <div className="relative flex-1 sm:w-64 transition-all duration-300">
//                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
//                     <input
//                       ref={searchInputRef}
//                       type="text"
//                       placeholder="Search tasks..."
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       className="w-full pl-10 pr-10 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
//                     />
//                     <button 
//                       onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }}
//                       className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//                     >
//                       <X size={16} />
//                     </button>
//                   </div>
//                 ) : (
//                   <button 
//                     onClick={() => setIsSearchOpen(true)}
//                     className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors border border-gray-100"
//                   >
//                     <ListFilter size={20} className="text-gray-500" /> 
//                     <span className="text-gray-700">Filter</span>
//                     <ChevronDown size={18} className="text-gray-500 ml-0.5" />
//                   </button>
//                 )}
//                 <div id='addtasks'>
//                 <button 
//                   disabled={isSaving}
//                   // Added conditional highlight class if modal is open via action
//                   onClick={() => { setEditingTask(null); setIsModalOpen(true); }} 
//                   className={cn(
//                     "flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 disabled:opacity-70",
//                     isModalOpen && !editingTask ? "bg-black text-white ring-4 " : "bg-black text-white"
//                   )}
//                 >
//                   {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16}/>}
//                   {isSaving ? 'Processing...' : 'New Task'}
//                 </button></div>
//               </div>
//             </div>
//           </div>
//         </header>

//         <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1 flex flex-col">
//           {filtered.length > 0 ? (
//             <div className="space-y-2">
//               <TaskTable
//                 title="This Week's To-Do"
//                 icon="/Rectangle 1896.svg"
//                 iconSize={6}
//                 tasks={thisWeeksTasks}
//                 isExpanded={thisWeeksExpanded}
//                 onToggleExpansion={() => setThisWeeksExpanded(!thisWeeksExpanded)}
//                 onToggleCompleted={handleToggleStatus}
//                 onEditTask={handleEditTask}
//                 onDeleteTask={handleDeleteTask} 
//                 openMenuId={openMenuId}
//                 onToggleMenu={setOpenMenuId}
//               />
//               <TaskTable
//                 title="Other Tasks"
//                 icon="/Rectangle 1896-2.svg"
//                 iconSize={6}
//                 tasks={otherTasks}
//                 isExpanded={otherTasksExpanded}
//                 onToggleExpansion={() => setOtherTasksExpanded(!otherTasksExpanded)}
//                 onToggleCompleted={handleToggleStatus}
//                 onEditTask={handleEditTask}
//                 onDeleteTask={handleDeleteTask} 
//                 openMenuId={openMenuId}
//                 onToggleMenu={setOpenMenuId}
//               />
//             </div>
//           ) : (
//             <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
//               <div className="mb-6">
//                 <Image 
//                   src="/not-found.svg" 
//                   alt="No tasks" 
//                   width={280} 
//                   height={280} 
//                   priority
//                 />
//               </div>
//               <h2 className="text-xl font-bold text-gray-800 mb-2">
//                 {searchQuery ? 'No results found' : 'No tasks yet'}
//               </h2>
//               <p className="text-gray-500 mb-8 max-w-xs">
//                 {searchQuery 
//                   ? `We couldn't find any tasks matching "${searchQuery}".` 
//                   : "You haven't created any tasks yet. Start by clicking the button below!"}
//               </p>
//               {!searchQuery && (
//                 <button 
//                   disabled={isSaving}
//                   onClick={() => setIsModalOpen(true)}
//                   className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all disabled:opacity-70"
//                 >
//                   {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20}/>} 
//                   {isSaving ? 'Loading...' : 'Create Your First Task'}
//                 </button>
//               )}
//             </div>
//           )}
//         </main>
//       </div>

//       <div id='progress-summary' className="w-full lg:w-80 shrink-0 bg-white shadow-2xl lg:shadow-none border-l border-gray-100">
//         <TaskSidebar
//           tasksCreated={tasksCreated}
//           overdueTasks={overdueCount}
//           completedTasks={completedCount}
//           progressPercentage={progressPercentage}
//         />
//       </div>
//     </div>
//   );
// }

// // Utility function used in the button className
// function cn(...classes: (string | boolean | undefined)[]) {
//   return classes.filter(Boolean).join(' ');
// }

// 'use client';

// import React, { useState, useEffect, useRef } from 'react';
// import Image from 'next/image';
// import { useSearchParams, useRouter } from 'next/navigation';
// import { Plus, Search, X, ListFilter, Loader2 } from 'lucide-react'; 
// import { useToast } from '@/components/ui/toast'; 
// import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
// import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
// import TaskTable from '@/components/my-tasks/TaskTable'; 
// import { Task, ApiResponse } from '@/utils/types';
// import { fetchData } from '@/utils/fetchData';
// import { CreateTaskPayload } from '@/actions/tasks/createTask';

// export default function MyTasksPage() {
//   const { showToast } = useToast(); 
  
//   // -- State --
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [editingTask, setEditingTask] = useState<Task | null>(null);
//   const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
//   const [isLoading, setIsLoading] = useState(false); 
//   const [isSaving, setIsSaving] = useState(false);
//   const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

//   const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
//   const [isSearchOpen, setIsSearchOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const searchInputRef = useRef<HTMLInputElement>(null);

//   const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
//   const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

//   // 1. FETCH ALL TASKS 
//   const fetchTasks = async () => {
//     try {
//       setIsLoading(true);
//       const response = await fetchData<ApiResponse<Task[]>>('/api/v1/tasks', {
//         method: 'GET',
//         skipCurrentDayFilter: true 
//       });
      
//       if (response) {
//         setTasks(response.data || []);
//       }
//     } catch (error: any) {
//       showToast(error.message, 'error');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Enable fetch on mount
//   useEffect(() => {
//     fetchTasks();
//   }, []);

//   // 2. CREATE / UPDATE HANDLER 
//   const handleCreateOrUpdateTask = async (data: CreateTaskPayload) => {
//     setIsSaving(true);
//     try {
//       const isEditing = !!editingTask;
//       const url = isEditing ? `/api/v1/tasks/${editingTask.id}` : '/api/v1/tasks';
//       const method = isEditing ? 'PATCH' : 'POST';

//       // --- LOGIC: CALCULATE OVERDUE (DEADLINE + 1 DAY) ---
//       const deadlineDate = new Date(data.deadline);
//       const overdueDate = new Date(deadlineDate);
//       overdueDate.setDate(deadlineDate.getDate() + 1);

//       // --- SANITIZE PAYLOAD ---
//       // We create a flexible payload to remove keys that might trigger 500 errors
//       const payload: any = {
//         ...data,
//         taskPriority: (data.taskPriority as string) === 'MID' ? 'MEDIUM' : data.taskPriority,
//         overdue: overdueDate.toISOString()
//       };

//       const response = await fetchData<ApiResponse<Task>>(url, {
//         method,
//         body: JSON.stringify(payload),
//       });

//       if (response) {
//         showToast(response.message || (isEditing ? "Task updated" : "Task created"), 'success');

//         if (isEditing) {
//           setTasks(prev => prev.map(t => t.id === editingTask.id ? response.data : t));
//         } else {
//           setTasks(prev => [response.data, ...prev]);
//         }
        
//         setIsModalOpen(false);
//         setEditingTask(null);
//       }
//     } catch (error: any) {
//       // Improved error reporting for 500s
//       const errorMsg = error.message.includes('500') 
//         ? "Server Error: Check if all required fields are filled." 
//         : error.message;
//       showToast(errorMsg, 'error');
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // 3. DELETE HANDLER
//   const handleDeleteTask = async (id: string) => {
//     const confirmed = window.confirm("Are you sure you want to delete this task?");
//     if (!confirmed) return;

//     setIsProcessingId(id);
//     try {
//       const response = await fetchData<ApiResponse<null>>(`/api/v1/tasks/${id}`, { 
//         method: 'DELETE' 
//       });
      
//       setTasks(prev => prev.filter(t => t.id !== id));
      
//       if (response?.message) {
//         showToast(response.message, 'success');
//       }
//     } catch (error: any) {
//       showToast(error.message, 'error');
//     } finally {
//       setIsProcessingId(null);
//     }
//   };

//   // 4. TOGGLE STATUS
//   const handleToggleStatus = async (id: string) => {
//     const task = tasks.find(t => t.id === id);
//     if (!task) return;

//     setIsProcessingId(id);
//     try {
//       const newStatus = task.taskStatus === 'COMPLETED' ? 'TO_DO' : 'COMPLETE';
//       const response = await fetchData<ApiResponse<Task>>(`/api/v1/tasks/${id}`, {
//         method: 'PATCH',
//         body: JSON.stringify({ taskStatus: newStatus })
//       });
      
//       if (response) {
//         setTasks(prev => prev.map(t => t.id === id ? response.data : t));
//         showToast(response.message, 'success');
//       }
//     } catch (error: any) {
//       showToast(error.message, 'error');
//     } finally {
//       setIsProcessingId(null);
//     }
//   };

//   // -- Filter & Grouping Logic --
//   const filtered = tasks.filter(t => {
//     const matchesType = taskType === 'all' || t.taskType?.toLowerCase() === taskType;
//     const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
//     return matchesType && matchesSearch;
//   });

//   const thisWeeksTasks = filtered.filter(t => {
//     if (!t.deadline) return false;
//     const d = new Date(t.deadline);
//     const today = new Date();
//     const start = new Date(today.setDate(today.getDate() - today.getDay()));
//     const end = new Date(today.setDate(today.getDate() + 6));
//     return d >= start && d <= end;
//   });

//   const otherTasks = filtered.filter(t => !thisWeeksTasks.find(tw => tw.id === t.id));

//   // -- Sidebar Stats --
//   const tasksCreated = tasks.length;
//   const completedCount = tasks.filter(t => t.taskStatus === 'COMPLETED').length;
//   const progressPercentage = tasksCreated > 0 ? Math.round((completedCount / tasksCreated) * 100) : 0;

//   if (isLoading) {
//     return (
//       <div className="flex-1 flex items-center justify-center h-screen">
//         <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row overflow-hidden">
      
//       <CreateTaskModal
//         isOpen={isModalOpen}
//         onCloseAction={() => { if(!isSaving) { setIsModalOpen(false); setEditingTask(null); } }}
//         onCreateTaskAction={handleCreateOrUpdateTask}
//         initialTask={editingTask}
//       />

//       <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
//         <header className="px-4 sm:px-8 py-6 bg-white lg:bg-transparent">
//           <div className="max-w-7xl mx-auto space-y-6">
//             <div className="flex items-center gap-3">
//               <Image src="/Group.svg" alt="Logo" width={32} height={32} />
//               <h1 className="text-2xl font-bold text-gray-800 tracking-tight">My Tasks</h1>
//             </div>
            
//             <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
//               <nav className="flex gap-6 w-full sm:w-auto">
//                 {['all', 'personal', 'project'].map(type => (
//                   <button
//                     key={type}
//                     onClick={() => setTaskType(type as any)}
//                     className={`pb-2 capitalize text-sm font-bold transition-all ${
//                       taskType === type ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400'
//                     }`}
//                   >
//                     {type}
//                   </button>
//                 ))}
//               </nav>

//               <div className="flex gap-3 w-full sm:w-auto items-center">
//                 {isSearchOpen ? (
//                   <div className="relative flex-1 sm:w-64">
//                     <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
//                     <input
//                       ref={searchInputRef}
//                       type="text"
//                       placeholder="Search tasks..."
//                       value={searchQuery}
//                       onChange={(e) => setSearchQuery(e.target.value)}
//                       className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-xl text-sm outline-none ring-2 ring-transparent focus:ring-blue-500/20"
//                     />
//                     <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="absolute right-3 top-1/2 -translate-y-1/2">
//                       <X size={16} />
//                     </button>
//                   </div>
//                 ) : (
//                   <button onClick={() => setIsSearchOpen(true)} className="flex-1 sm:flex-none inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold border border-gray-100 shadow-sm">
//                     <ListFilter size={20} /> <span>Filter</span>
//                   </button>
//                 )}
                
//                 <button 
//                   disabled={isSaving}
//                   onClick={() => { setEditingTask(null); setIsModalOpen(true); }} 
//                   className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-black text-white hover:bg-gray-800 transition-all"
//                 >
//                   {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16}/>}
//                   {isSaving ? 'Saving...' : 'New Task'}
//                 </button>
//               </div>
//             </div>
//           </div>
//         </header>

//         <main className="max-w-7xl mx-auto w-full p-4 sm:p-8 flex-1">
//           {filtered.length > 0 ? (
//             <div className="space-y-2">
//               <TaskTable
//                 title="This Week's To-Do"
//                 tasks={thisWeeksTasks}
//                 isExpanded={thisWeeksExpanded}
//                 onToggleExpansion={() => setThisWeeksExpanded(!thisWeeksExpanded)}
//                 onToggleCompleted={handleToggleStatus}
//                 onEditTask={(task) => { setEditingTask(task); setIsModalOpen(true); }}
//                 onDeleteTask={handleDeleteTask} 
//                 openMenuId={openMenuId}
//                 onToggleMenu={setOpenMenuId}
//                 isProcessingId={isProcessingId}
//               />
//               <TaskTable
//                 title="Other Tasks"
//                 tasks={otherTasks}
//                 isExpanded={otherTasksExpanded}
//                 onToggleExpansion={() => setOtherTasksExpanded(!otherTasksExpanded)}
//                 onToggleCompleted={handleToggleStatus}
//                 onEditTask={(task) => { setEditingTask(task); setIsModalOpen(true); }}
//                 onDeleteTask={handleDeleteTask} 
//                 openMenuId={openMenuId}
//                 onToggleMenu={setOpenMenuId}
//                 isProcessingId={isProcessingId}
//               />
//             </div>
//           ) : (
//             <div className="flex flex-col items-center justify-center py-20 text-center">
//               <Image 
//                 src="/not-found.svg" 
//                 alt="No tasks" 
//                 width={200} 
//                 height={200} 
//                 priority 
//                 style={{ height: 'auto', width: 'auto' }}
//               />
//               <h2 className="text-xl font-bold mt-4">No tasks found</h2>
//               <p className="text-gray-500">Get started by creating a new task!</p>
//             </div>
//           )}
//         </main>
//       </div>

//       <div className="w-full lg:w-80 shrink-0 bg-white border-l border-gray-100">
//         <TaskSidebar
//           tasksCreated={tasksCreated}
//           overdueTasks={tasks.filter(t => t.taskStatus === 'OVERDUE').length}
//           completedTasks={completedCount}
//           progressPercentage={progressPercentage}
//         />
//       </div>
//     </div>
//   );
// }