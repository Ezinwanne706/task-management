
// 'use client';

// import { useState, useEffect } from 'react';
// import { X, Calendar, Flag, ChevronLeft, ChevronRight, ChevronDown, Plus } from 'lucide-react';
// import { DayPicker } from 'react-day-picker'; 
// import 'react-day-picker/dist/style.css'; 

// interface Task {
//   id: string;
//   title: string;
//   description: string;
//   priority: string;
//   dueDate: string;
//   status: string;
//   type: string;
//   completed: boolean;
// }

// interface CreateTaskModalProps {
//   isOpen: boolean;
//   onCloseAction: () => void;
//   onCreateTaskAction: (taskData: any) => void;
//   initialTask?: Task | null;  
// }

// export default function CreateTaskModal({ 
//   isOpen, 
//   onCloseAction, 
//   onCreateTaskAction, 
//   initialTask 
// }: CreateTaskModalProps) {
//   const [title, setTitle] = useState('');
//   const [description, setDescription] = useState('');
//   const [priority, setPriority] = useState<'High' | 'Mid' | 'Low'>('Mid');
//   const [dueDate, setDueDate] = useState('');
//   const [status, setStatus] = useState('To-Do');
//   const [showCalendar, setShowCalendar] = useState(false);
  
//   const isEditing = !!initialTask;

//   useEffect(() => {
//     if (initialTask) {
//       setTitle(initialTask.title);
//       setDescription(initialTask.description);
//       setPriority(initialTask.priority as 'High' | 'Mid' | 'Low');
//       setDueDate(initialTask.dueDate);
//       setStatus(initialTask.status);
//     } else {
//       setTitle('');
//       setDescription('');
//       setPriority('Mid');
//       setDueDate('');
//       setStatus('To-Do');
//     }
//   }, [initialTask]);

//   useEffect(() => {
//     if (!isOpen) {
//       setTitle('');
//       setDescription('');
//       setPriority('Mid');
//       setDueDate('');
//       setStatus('To-Do');
//       setShowCalendar(false);
//     }
//   }, [isOpen]);

//   if (!isOpen) return null;

//   const getStatusStyles = (s: string) => {
//     switch (s) {
//       case 'To-Do': return 'bg-gray-100 text-gray-700 border-gray-300';
//       case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
//       case 'Completed': return 'bg-green-50 text-green-700 border-green-200';
//       default: return 'bg-gray-50 text-gray-600 border-gray-200';
//     }
//   };

//   const getPriorityStyles = (p: string) => {
//     const lowerP = p.toLowerCase();
//     switch (lowerP) {
//       case 'high': return { bg: ' text-red-700 border-red-100', color: '#dc2626' };
//       case 'medium': 
//       case 'mid': return { bg: 'text-orange-700 border-orange-100', color: '#d97706' };
//       case 'low': return { bg: ' text-green-700 border-green-100', color: '#16a34a' };
//       default: return { bg: ' text-gray-600 border-gray-100', color: '#4b5563' };
//     }
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!title.trim() || !dueDate) return;
//     onCreateTaskAction({
//       title: title.trim(),
//       description: description.trim(),
//       priority,
//       dueDate,
//       status,
//       type: 'Personal',
//       completed: status === 'Completed',
//     });
//     onCloseAction();
//   };

//   return (
//     <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
//       <div id='task-form' className="relative bg-white rounded-[2rem] w-full max-w-md border-8 border-gray-100 shadow-xl">
        
//         {/* Breadcrumb Header */}
//         <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between">
//           <div className="flex items-center gap-3 text-gray-400">
//             <div className="flex items-center gap-1">
//               <ChevronLeft className="w-4 h-4 cursor-pointer hover:text-gray-900" onClick={onCloseAction} />
//               <ChevronRight className="w-4 h-4" />
//             </div>
//             <nav className="flex items-center gap-2 text-xs">
//               <span className="cursor-pointer hover:text-gray-900" onClick={onCloseAction}>Home</span>
//               <span>/</span>
//               <span className="cursor-pointer hover:text-gray-900" onClick={onCloseAction}>My Tasks</span>
//               <span>/</span>
//               <span className="text-gray-900 font-medium">{isEditing ? 'Edit Task' : 'New Task'}</span>
//             </nav>
//           </div>
//           <button onClick={onCloseAction} className="p-1 hover:bg-gray-100 rounded-full">
//             <X className="w-5 h-5 text-gray-400" />
//           </button>
//         </div>

//         {/* Title Row */}
//         <div className="px-6 pt-5 flex items-center gap-3">
//           <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Task' : 'New Task'}</h2>
//           <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100 text-[10px] font-bold uppercase">
//             Personal
//           </span>
//         </div>

//         <form onSubmit={handleSubmit} className="p-6 space-y-4">
//           {/* Task Title */}
//           <div>
//             <label className="block text-sm font-bold text-gray-700 mb-1.5">Task Title</label>
//             <input
//               type="text"
//               value={title}
//               placeholder='ex.: Document Review with Project Manager'
//               onChange={(e) => setTitle(e.target.value)}
//               className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
//               required
//             />
//           </div>

//           {/* Description */}
//           <div>
//             <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
//             <textarea
//               value={description}
//               placeholder='Add a note'
//               onChange={(e) => setDescription(e.target.value)}
//               rows={3}
//               className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-4">
//             {/* Status Dropdown */}
//             <div className="space-y-1.5">
//               <label className="block text-sm font-bold text-gray-700">Status</label>
//               <div className="relative flex items-center w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
//                 <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyles(status)}`}>
//                   {status}
//                 </div>
//                 <select
//                   value={status}
//                   onChange={(e) => setStatus(e.target.value)}
//                   className="absolute inset-0 opacity-0 cursor-pointer w-full"
//                 >
//                   <option value="To-Do">To-Do</option>
//                   <option value="In Progress">In Progress</option>
//                   <option value="Completed">Completed</option>
//                 </select>
//                 <ChevronDown className="ml-auto w-4 h-4 text-gray-400" />
//               </div>
//             </div>

//             {/* Priority Dropdown */}
//             <div className="space-y-1.5">
//               <label className="block text-sm font-bold text-gray-700">Priority</label>
//               <div className="relative flex items-center w-full px-3 py-2 border border-gray-300 rounded-lg bg-white">
//                 <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${getPriorityStyles(priority).bg}`}>
//                   <Flag className="w-3 h-3" style={{ fill: getPriorityStyles(priority).color, color: getPriorityStyles(priority).color }} />
//                   {priority}
//                 </div>
//                 <select
//                   value={priority}
//                   onChange={(e) => setPriority(e.target.value as any)}
//                   className="absolute inset-0 opacity-0 cursor-pointer w-full"
//                 >
//                   <option value="Low">Low</option>
//                   <option value="Mid">Mid</option>
//                   <option value="High">High</option>
//                 </select>
//                 <ChevronDown className="ml-auto w-4 h-4 text-gray-400" />
//               </div>
//             </div>
//           </div>

//           {/* Due Date - LOCKED DURING EDITING */}
//           <div className="relative">
//             <label className="block text-sm font-bold text-gray-700 mb-1.5">Due Date</label>
//             <div className="relative">
//               <div 
//                 onClick={() => !isEditing && setShowCalendar(!showCalendar)} 
//                 className={`w-full px-4 py-2.5 border border-gray-300 rounded-lg flex justify-between items-center text-sm transition-all ${
//                   isEditing 
//                     ? "bg-gray-50 cursor-not-allowed border-gray-200" 
//                     : "cursor-pointer hover:border-blue-400"
//                 }`}
//               >
//                 <span className={`${dueDate ? "text-gray-900" : "text-gray-400"} ${isEditing ? "text-gray-500 font-medium" : ""}`}>
//                   {dueDate || 'Select a date'}
//                 </span>
//                 <Calendar className={`w-4 h-4 ${isEditing ? "text-gray-300" : "text-gray-400"}`} />
//               </div>

//               {/* Only show calendar if NOT editing */}
//               {showCalendar && !isEditing && (
//                 <div className="absolute left-0 bottom-full mb-2 z-[110] bg-white border border-gray-200 rounded-xl shadow-2xl p-2 animate-in fade-in zoom-in duration-200">
//                   <DayPicker 
//                     mode="single" 
//                     selected={dueDate ? new Date(dueDate) : undefined} 
//                     onSelect={(d) => { 
//                       if(d) {
//                         const y = d.getFullYear();
//                         const m = String(d.getMonth() + 1).padStart(2, '0');
//                         const day = String(d.getDate()).padStart(2, '0');
//                         setDueDate(`${y}-${m}-${day}`);
//                       }
//                       setShowCalendar(false); 
//                     }} 
//                   />
//                 </div>
//               )}
//             </div>
//             {isEditing && (
//               <p className="mt-1.5 text-[10px] text-gray-400 italic font-medium">
//                 Due date cannot be modified while editing.
//               </p>
//             )}
//           </div>

//           {/* Footer Actions */}
//           <div className="flex justify-end gap-3 pt-4">
//             <button 
//               type="button" 
//               onClick={onCloseAction} 
//               className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 border border-gray-100 rounded-xl transition-colors"
//             >
//               Cancel
//             </button>
//             <button 
//               type="submit" 
//               className="px-6 py-2 bg-[#1A1C1E] text-white rounded-xl font-bold text-sm hover:bg-black transition-all flex items-center gap-2 active:scale-95"
//             >
//               {!isEditing && <Plus className="w-4 h-4" />}
//               {isEditing ? 'Update Task' : 'Create Task'}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, Flag, ChevronLeft, ChevronDown, Plus } from 'lucide-react';
import { DayPicker } from 'react-day-picker'; 
import 'react-day-picker/dist/style.css'; 
import { CreateTaskPayload, TaskStatus, TaskPriority } from '@/actions/tasks/createTask'; 

interface CreateTaskModalProps {
  isOpen: boolean;
  onCloseAction: () => void;
  onCreateTaskAction: (taskData: CreateTaskPayload) => void;
  initialTask?: any | null;  
}

export default function CreateTaskModal({ 
  isOpen, 
  onCloseAction, 
  onCreateTaskAction, 
  initialTask 
}: CreateTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('LOW');
  const [deadline, setDeadline] = useState(''); // Stores YYYY-MM-DD
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('TO_DO');
  const [showCalendar, setShowCalendar] = useState(false);
  
  const isEditing = !!initialTask;

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setTaskPriority(initialTask.taskPriority || 'LOW');
      setTaskStatus(initialTask.taskStatus || 'TO_DO');

      // Fix for "Previous Day" bug: 
      // If the date comes as an ISO string, we extract the date part without letting JS shift timezones.
      if (initialTask.deadline) {
        const datePart = initialTask.deadline.includes('T') 
          ? initialTask.deadline.split('T')[0] 
          : initialTask.deadline;
        setDeadline(datePart);
      }
    } else {
      resetForm();
    }
  }, [initialTask, isOpen]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setTaskPriority('LOW');
    setDeadline('');
    setTaskStatus('TO_DO');
    setShowCalendar(false);
  };

  if (!isOpen) return null;

  const formatLabel = (str: string) => str.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());

  const getStatusStyles = (s: string) => {
    switch (s) {
      case 'TO_DO': return 'bg-gray-100 text-gray-700 border-gray-300';
      case 'IN_PROGRESS': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'COMPLETED': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const getPriorityStyles = (p: string) => {
    switch (p) {
      case 'HIGH': return { bg: 'text-red-700 border-red-100', color: '#dc2626' };
      case 'MID': return { bg: 'text-orange-700 border-orange-100', color: '#d97706' };
      case 'LOW': return { bg: 'text-green-700 border-green-100', color: '#16a34a' };
      default: return { bg: 'text-gray-600 border-gray-100', color: '#4b5563' };
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    // Create a timezone-safe ISO string for the backend
    // We append a neutral time to prevent the backend from shifting it
    const isoDeadline = new Date(`${deadline}T12:00:00`).toISOString();

    const payload: CreateTaskPayload = {
      title: title.trim(),
      description: description.trim(),
      deadline: isoDeadline, 
      taskStatus: taskStatus,
      taskType: 'PERSONAL', 
      taskPriority: taskPriority,
      projectId: initialTask?.projectId || 'PR-6DGPV2JP526JER', 
      assigneeIds: initialTask?.assigneeIds || []      
    };

    onCreateTaskAction(payload);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
      <div className="relative bg-white rounded-[2rem] w-full max-w-md border-8 border-gray-100 shadow-xl overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-gray-400">
            <ChevronLeft className="w-4 h-4 cursor-pointer hover:text-gray-900" onClick={onCloseAction} />
            <nav className="flex items-center gap-2 text-xs">
              <span>Home</span>
              <span>/</span>
              <span className="text-gray-900 font-medium">{isEditing ? 'Edit Task' : 'New Task'}</span>
            </nav>
          </div>
          <button onClick={onCloseAction} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="px-6 pt-5 flex items-center gap-3">
          <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Edit Task' : 'New Task'}</h2>
          <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100 text-[10px] font-bold">
            PERSONAL
          </span>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Task Title</label>
            <input
              type="text"
              value={title}
              placeholder='ex.: Document Review'
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Description</label>
            <textarea
              value={description}
              placeholder='Add a note'
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/20 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700">Status</label>
              <div className="relative flex items-center w-full px-3 py-2 border border-gray-300 rounded-lg">
                <div className={`px-3 py-1 rounded-full text-[11px] font-bold border ${getStatusStyles(taskStatus)}`}>
                  {formatLabel(taskStatus)}
                </div>
                <select
                  value={taskStatus}
                  onChange={(e) => setTaskStatus(e.target.value as TaskStatus)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                >
                  <option value="TO_DO">To-Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
                <ChevronDown className="ml-auto w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-gray-700">Priority</label>
              <div className="relative flex items-center w-full px-3 py-2 border border-gray-300 rounded-lg">
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${getPriorityStyles(taskPriority).bg}`}>
                  <Flag className="w-3 h-3" style={{ fill: getPriorityStyles(taskPriority).color, color: getPriorityStyles(taskPriority).color }} />
                  {taskPriority}
                </div>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                >
                  <option value="LOW">Low</option>
                  <option value="MID">Mid</option>
                  <option value="HIGH">High</option>
                </select>
                <ChevronDown className="ml-auto w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Due Date</label>
            <div className="relative">
              <div 
                onClick={() => setShowCalendar(!showCalendar)} 
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg flex justify-between items-center text-sm cursor-pointer hover:border-blue-400"
              >
                <span className={deadline ? "text-gray-900" : "text-gray-400"}>
                  {deadline || 'Select a date'}
                </span>
                <Calendar className="w-4 h-4 text-gray-400" />
              </div>

              {showCalendar && (
                <div className="absolute left-0 bottom-full mb-2 z-[110] bg-white border border-gray-200 rounded-xl shadow-2xl p-2">
                  <DayPicker 
                    mode="single" 
                    selected={deadline ? new Date(`${deadline}T12:00:00`) : undefined} 
                    onSelect={(d) => { 
                      if(d) {
                        const y = d.getFullYear();
                        const m = String(d.getMonth() + 1).padStart(2, '0');
                        const day = String(d.getDate()).padStart(2, '0');
                        setDeadline(`${y}-${m}-${day}`);
                      }
                      setShowCalendar(false); 
                    }} 
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onCloseAction} className="px-6 py-2 text-sm font-bold text-gray-500 border border-gray-100 rounded-xl">
              Cancel
            </button>
            <button type="submit" className="px-6 py-2 bg-black text-white rounded-xl font-bold text-sm flex items-center gap-2 transition-all active:scale-95">
              {!isEditing && <Plus className="w-4 h-4" />}
              {isEditing ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}