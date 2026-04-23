'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronDown, ChevronRight, Calendar, Loader2, ChevronLeft } from 'lucide-react';
import { getTasksAction } from '@/actions/tasks/getAllTask'; 
import toast from 'react-hot-toast';

type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface Task {
  id: string;
  task: string;
  status: 'To-do' | 'In Progress' | 'Completed';
  type: string;  
  priority: 'Low' | 'Mid' | 'High' | 'Critical';
  deadline: string;
}

interface TasksProps {
  assigneeID: string; 
  userName?: string;
  onClose: () => void;
  setCurrentView: SetCurrentView;  
}

const Tasks: React.FC<TasksProps> = ({ assigneeID, userName }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [expanded, setExpanded] = useState({
    overdue: true,
    inProgress: true,
    completed: true,
    todo: true,
  });

  const now = new Date();

  const fetchTasks = useCallback(async () => {
    if (!assigneeID) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await getTasksAction({ pageSize: 100 });
      
      const isSuccessful = result?.success;
      const rawData = result?.data;

      if (isSuccessful && Array.isArray(rawData)) {
        const filtered = rawData.filter((t: any) => {
          const isProject = !!t.projectId || t.taskType === 'PROJECT';
          if (isProject) {
            return Array.isArray(t.assignees) && 
                   t.assignees.some((a: any) => String(a.userId) === String(assigneeID) || String(a.id) === String(assigneeID));
          } else {
            return String(t.createdBy) === String(assigneeID);
          }
        });

        const mappedTasks: Task[] = filtered.map((t: any) => ({
          id: t.id,
          task: t.title || "Untitled Task",
          status: t.isCompleted ? 'Completed' : 
                  (t.taskStatus === 'IN_PROGRESS') ? 'In Progress' : 'To-do',
          type: t.projectId ? 'PROJECT' : 'PERSONAL',
          priority: t.taskPriority === 'CRITICAL' ? 'Critical' :
                    t.taskPriority === 'HIGH' ? 'High' :
                    (t.taskPriority === 'MEDIUM' || t.taskPriority === 'MID') ? 'Mid' : 'Low',
          deadline: t.deadline || new Date().toISOString(),
        }));

        setTasks(mappedTasks);
      } else {
        setTasks([]);
      }
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("An error occurred while fetching tasks");
    } finally {
      setLoading(false);
    }
  }, [assigneeID]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Reset page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const filteredData = useMemo(() => {
    if (filter === 'all') return tasks;
    const limitDate = new Date();
    if (filter === 'week') limitDate.setDate(now.getDate() - 7);
    else if (filter === 'month') limitDate.setMonth(now.getMonth() - 1);
    else if (filter === 'year') limitDate.setFullYear(now.getFullYear() - 1);
    
    return tasks.filter(task => new Date(task.deadline) >= limitDate);
  }, [tasks, filter]);

  // --- Pagination Logic ---
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(start, start + itemsPerPage);
  }, [filteredData, currentPage]);

  const renderPriorityFlag = (priority: string) => {
    const flagSrc = priority === 'Critical' || priority === 'High' ? '/Flag.svg' : 
                    priority === 'Mid' ? '/Flag-2.svg' : '/Flag-3.svg';
    
    let priorityClasses = '';
    switch (priority) {
      case 'Critical':
      case 'High': priorityClasses = 'text-red-600 bg-red-50 border-red-600'; break;
      case 'Mid': priorityClasses = 'text-amber-600 bg-amber-50 border-amber-600'; break;
      case 'Low': priorityClasses = 'text-green-600 bg-green-50 border-green-600'; break;
      default: priorityClasses = 'text-gray-600 bg-gray-50 border-gray-600';
    }

    return (
      <div className={`inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full border text-xs font-medium ${priorityClasses}`}>
        <img src={flagSrc} alt={priority} className="w-3 h-3 object-contain" />
        <span>{priority}</span>
      </div>
    );
  };

  const getStatusDisplay = (task: Task) => {
    const deadlineDate = new Date(task.deadline);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    if (deadlineDate < today && task.status !== 'Completed') {
      return { label: 'Overdue', classes: 'text-red-600 bg-red-50 border-red-600' };
    }

    switch (task.status) {
      case 'To-do': return { label: 'To-do', classes: 'text-gray-600 bg-gray-50 border-gray-600' };
      case 'In Progress': return { label: 'In Progress', classes: 'text-blue-600 bg-blue-50 border-blue-600' };
      case 'Completed': return { label: 'Completed', classes: 'text-green-600 bg-green-50 border-green-600' };
      default: return { label: task.status, classes: '' };
    }
  };

  const renderDeadlineContent = (task: Task) => {
    const deadlineDate = new Date(task.deadline);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (task.status === 'Completed') return <span className="text-green-600 text-sm font-medium">Finished</span>;
    if (diffDays < 0) return <span className="text-red-600 font-bold text-sm">{Math.abs(diffDays)} Days Overdue!</span>;
    return <span className="text-gray-700 text-sm font-medium">{deadlineDate.toLocaleDateString('en-GB')}</span>;
  };

  const renderSection = (sectionTasks: Task[], title: string, key: keyof typeof expanded, isSpecial = false) => {
    // UPDATED: Removed the guard clause that was hiding non-special empty sections
    return (
      <div className="mb-6 bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
          <button 
            onClick={() => setExpanded(prev => ({ ...prev, [key]: !prev[key] }))}
            className="flex items-center gap-2 text-sm font-bold text-gray-700 outline-none"
          >
            {expanded[key] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <div className={`w-1 h-4 rounded-full ${key === 'overdue' ? 'bg-red-500' : 'bg-blue-500'}`} />
            {title} ({sectionTasks.length})
          </button>
        </div>
        {expanded[key] && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Task Title', 'Status', 'Type', 'Priority', isSpecial ? 'Deadline Status' : 'Deadline'].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase border-x border-gray-100">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {sectionTasks.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-400 italic bg-gray-50/20">No tasks in this category on this page</td></tr>
                ) : (
                  sectionTasks.map(task => {
                    const status = getStatusDisplay(task);
                    return (
                      <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-bold text-gray-950 border-x border-gray-100">{task.task}</td>
                        <td className="px-6 py-4 border-x border-gray-100">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${status.classes}`}>{status.label}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-950 border-x border-gray-100 font-semibold uppercase">{task.type}</td>
                        <td className="px-6 py-4 border-x border-gray-100">{renderPriorityFlag(task.priority)}</td>
                        <td className="px-6 py-4 border-x border-gray-100">{renderDeadlineContent(task)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 gap-4">
      <Loader2 className="animate-spin text-blue-600" size={32} />
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Loading Assignments...</p>
    </div>
  );

  // Categorize the currently paginated slice
  const overdue = paginatedData.filter(t => new Date(t.deadline) < now && t.status !== 'Completed');
  const inProgress = paginatedData.filter(t => t.status === 'In Progress' && new Date(t.deadline) >= now);
  const completed = paginatedData.filter(t => t.status === 'Completed');
  const todo = paginatedData.filter(t => t.status === 'To-do' && new Date(t.deadline) >= now);

  return (
    <div className="p-4" onClick={() => setIsFilterOpen(false)}>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Tasks Overview</h2>
          <p className="text-xs text-gray-500 font-medium">Showing {paginatedData.length} of {filteredData.length} tasks</p>
        </div>
        <div className="relative">
          <button 
            onClick={(e) => { e.stopPropagation(); setIsFilterOpen(!isFilterOpen); }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Calendar size={16} /> 
            {filter === 'all' ? 'All Time' : `This ${filter.charAt(0).toUpperCase() + filter.slice(1)}`} 
            <ChevronDown size={14} />
          </button>
          {isFilterOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-xl z-20 overflow-hidden">
              {['all', 'week', 'month', 'year'].map(f => (
                <button 
                  key={f} 
                  onClick={() => { setFilter(f as any); setIsFilterOpen(false); }} 
                  className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 capitalize transition-colors"
                >
                  {f === 'all' ? 'All Time' : `This ${f}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {/* All sections now render their headers even if the current page slice has no tasks for them */}
        {renderSection(overdue, 'Tasks Overdue', 'overdue', true)}
        {renderSection(inProgress, 'Tasks In Progress', 'inProgress')}
        {renderSection(todo, 'Tasks To-Do', 'todo')}
        {renderSection(completed, 'Tasks Completed', 'completed', true)}
      </div>

      {/* --- Pagination Controls --- */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 px-2 py-4 bg-gray-50 rounded-xl border border-gray-100">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-gray-600 transition-colors"
          >
            <ChevronLeft size={18} /> Previous
          </button>
          
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  currentPage === page 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-white text-gray-600 hover:bg-gray-200 border border-gray-200'
                }`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-gray-600 transition-colors"
          >
            Next <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Tasks;