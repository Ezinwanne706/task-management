'use client';
import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation'; // Added for routing
import { Plus, Search, X, ListFilter, ChevronDown, Loader2 } from 'lucide-react'; 
import { useToast } from '@/components/ui/toast'; 
import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
import TaskTable, {Task} from '@/components/my-tasks/TaskTable'; 

const simulateApi = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));

export default function MyTasksPage() {
  const { showToast } = useToast(); 
  const searchParams = useSearchParams(); // Hook to read URL params
  const router = useRouter(); // Hook to clean up URL
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);

  const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
  const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

  // --- NEW: Effect to handle auto-opening modal from Sidebar redirect ---
  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'create') {
      setEditingTask(null); // Ensure we aren't in edit mode
      setIsModalOpen(true);

      // Clean up the URL so the modal doesn't re-open on refresh
      const params = new URLSearchParams(searchParams.toString());
      params.delete('action');
      router.replace(`/dashboard/my-tasks${params.toString() ? `?${params.toString()}` : ''}`);
    }
  }, [searchParams, router]);
  // ----------------------------------------------------------------------

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('tasks') || '[]');
    const migratedTasks = stored.map((t: any) => ({
      ...t,
      completed: t.completed ?? t.status === 'Completed'
    }));
    setTasks(migratedTasks);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [isSearchOpen]);

  const saveAndSetTasks = (newTasks: Task[]) => {
    setTasks(newTasks);
    localStorage.setItem('tasks', JSON.stringify(newTasks));
  };

  const handleToggleStatus = async (id: string) => {
    setIsProcessingId(id);
    await simulateApi(500);

    const updated = tasks.map((t): Task => {
      if (t.id === id) {
        const isCurrentlyCompleted = t.status === 'Completed';
        const newStatus = isCurrentlyCompleted 
          ? (t.lastStatus || 'To-Do') 
          : 'Completed';

        return { 
          ...t, 
          status: newStatus as Task['status'],
          lastStatus: isCurrentlyCompleted ? t.lastStatus : (t.status !== 'Completed' ? t.status : 'To-Do') as Task['lastStatus'],
          completed: !isCurrentlyCompleted 
        };
      }
      return t;
    });

    saveAndSetTasks(updated);
    showToast('Status updated successfully', 'success');
    setIsProcessingId(null);
  };
  
  const handleDeleteTask = async (id: string) => {
    setIsProcessingId(id);
    await simulateApi(600);

    const updated = tasks.filter(t => t.id !== id);
    saveAndSetTasks(updated);
    showToast('Task deleted successfully', 'error');
    setIsProcessingId(null);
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

  const processedTasks = tasks.map(t => ({ ...t, status: getDerivedStatus(t) }));
  
  const filtered = processedTasks.filter(t => {
    const matchesType = taskType === 'all' || t.type.toLowerCase() === taskType;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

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
      
      <CreateTaskModal
        isOpen={isModalOpen}
        onCloseAction={() => { if(!isSaving) { setIsModalOpen(false); setEditingTask(null); } }}
        onCreateTaskAction={async (data: any) => {
          setIsSaving(true);
          await simulateApi(1000);

          if (editingTask) {
            saveAndSetTasks(tasks.map(t => t.id === editingTask.id ? { ...editingTask, ...data, completed: data.status === 'Completed' } : t));
            showToast('Task updated successfully', 'success'); 
          } else {
            const newTask: Task = { 
              id: Date.now().toString(), 
              ...data, 
              completed: data.status === 'Completed' 
            };
            saveAndSetTasks([...tasks, newTask]);
            showToast('New task added!', 'success'); 
          }
          setIsSaving(false);
          setIsModalOpen(false);
          setTaskType('all');
        }}
        initialTask={editingTask}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen">
        <header className="px-4 sm:px-8 py-6 shadow-sm sm:shadow-none bg-white lg:bg-transparent">
          <div className="max-w-7xl mx-auto space-y-6">
            <div id='tasks' className="flex items-center gap-3">
              <Image src="/Group.svg" alt="Logo" width={32} height={32} />
              <h1 className="text-2xl font-bold text-gray-800 tracking-tight">My Tasks</h1>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <nav id='alltasks' className="flex gap-6 w-full sm:w-auto overflow-x-auto no-scrollbar">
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

              <div className="flex gap-3 w-full sm:w-auto items-center">
                {isSearchOpen ? (
                  <div className="relative flex-1 sm:w-64 transition-all duration-300">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-10 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-all"
                    />
                    <button 
                      onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => setIsSearchOpen(true)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white px-4 py-2 rounded-xl text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors border border-gray-100"
                  >
                    <ListFilter size={20} className="text-gray-500" /> 
                    <span className="text-gray-700">Filter</span>
                    <ChevronDown size={18} className="text-gray-500 ml-0.5" />
                  </button>
                )}
                <div id='addtasks'>
                <button 
                  disabled={isSaving}
                  // Added conditional highlight class if modal is open via action
                  onClick={() => { setEditingTask(null); setIsModalOpen(true); }} 
                  className={cn(
                    "flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95 disabled:opacity-70",
                    isModalOpen && !editingTask ? "bg-black text-white ring-4 " : "bg-black text-white"
                  )}
                >
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16}/>}
                  {isSaving ? 'Processing...' : 'New Task'}
                </button></div>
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
                onDeleteTask={handleDeleteTask} 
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
                onDeleteTask={handleDeleteTask} 
                openMenuId={openMenuId}
                onToggleMenu={setOpenMenuId}
              />
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
              <div className="mb-6">
                <Image 
                  src="/not-found.svg" 
                  alt="No tasks" 
                  width={280} 
                  height={280} 
                  priority
                />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                {searchQuery ? 'No results found' : 'No tasks yet'}
              </h2>
              <p className="text-gray-500 mb-8 max-w-xs">
                {searchQuery 
                  ? `We couldn't find any tasks matching "${searchQuery}".` 
                  : "You haven't created any tasks yet. Start by clicking the button below!"}
              </p>
              {!searchQuery && (
                <button 
                  disabled={isSaving}
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all disabled:opacity-70"
                >
                  {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20}/>} 
                  {isSaving ? 'Loading...' : 'Create Your First Task'}
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      <div id='progress-summary' className="w-full lg:w-80 shrink-0 bg-white shadow-2xl lg:shadow-none border-l border-gray-100">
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

// Utility function used in the button className
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

// 'use client';
// import React, { useState, useEffect, useRef } from 'react';
// import Image from 'next/image';
// import { Plus, Search, X, ListFilter, ChevronDown } from 'lucide-react'; 
// import { useToast } from '@/components/ui/toast'; 
// import CreateTaskModal from '@/components/my-tasks/CreateTaskModal';
// import TaskSidebar from '@/components/my-tasks/TaskSideBar'; 
// import TaskTable, {Task} from '@/components/my-tasks/TaskTable'; 

// export default function MyTasksPage() {
//   const { showToast } = useToast(); 
  
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [editingTask, setEditingTask] = useState<Task | null>(null);
//   const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  
//   const [taskType, setTaskType] = useState<'all' | 'personal' | 'project'>('all');
//   const [isSearchOpen, setIsSearchOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState('');
//   const searchInputRef = useRef<HTMLInputElement>(null);

//   const [thisWeeksExpanded, setThisWeeksExpanded] = useState(true);
//   const [otherTasksExpanded, setOtherTasksExpanded] = useState(true);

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

//   const handleToggleStatus = (id: string) => {
//   const updated = tasks.map((t): Task => {
//     if (t.id === id) {
//       const isCurrentlyCompleted = t.status === 'Completed';
//       const newStatus = isCurrentlyCompleted 
//         ? (t.lastStatus || 'To-Do') 
//         : 'Completed';

//       return { 
//         ...t, 
//         status: newStatus as Task['status'],
//         lastStatus: isCurrentlyCompleted ? t.lastStatus : (t.status !== 'Completed' ? t.status : 'To-Do') as Task['lastStatus'],
//         completed: !isCurrentlyCompleted 
//       };
//     }
//     return t;
//   });

//   saveAndSetTasks(updated);
//   showToast('Status updated successfully', 'success');
// };
  
//   const handleDeleteTask = (id: string) => {
//     const updated = tasks.filter(t => t.id !== id);
//     saveAndSetTasks(updated);
//     showToast('Task deleted successfully', 'error');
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
//         onCloseAction={() => { setIsModalOpen(false); setEditingTask(null); }}
//         onCreateTaskAction={(data: any) => {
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
            
//             <div  className="flex flex-col sm:flex-row justify-between items-center gap-4">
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
//                   onClick={() => { setEditingTask(null); setIsModalOpen(true); }} 
//                   className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-black text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md transition-all active:scale-95"
//                 >
//                   <Plus size={16}/>New Task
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
//                   onClick={() => setIsModalOpen(true)}
//                   className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-gray-800 transition-all"
//                 >
//                   <Plus size={20}/> Create Your First Task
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