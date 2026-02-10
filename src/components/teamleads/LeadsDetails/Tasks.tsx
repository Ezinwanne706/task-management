'use client';

import React, { useState } from 'react';
import { Lead } from '../MockData';  
import { ChevronDown, ChevronRight, Calendar } from 'lucide-react';

type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface Task {
  id: number;
  task: string;
  status: 'To-do' | 'In Progress' | 'Completed';
  type: string;  
  priority: 'Low' | 'Mid' | 'High';
  deadline: string;
}

interface TasksProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;  
}

const Tasks: React.FC<TasksProps> = ({ lead }) => {
  const allTasks = lead.projects.flatMap(project => project.tasks);
  const now = new Date();

  // --- State Management ---
  const [filter, setFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [expanded, setExpanded] = useState({
    overdue: true,
    inProgress: true,
    completed: true,
    todo: true,
  });

  // --- Filter Logic ---
  const getFilteredTasks = (tasks: Task[]) => {
    if (filter === 'all') return tasks;
    const today = new Date();
    let startDate: Date, endDate: Date;
    
    if (filter === 'week') {
      const dayOfWeek = today.getDay();
      startDate = new Date(today);
      startDate.setDate(today.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (filter === 'month') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
    } else {
      startDate = new Date(today.getFullYear(), 0, 1);
      endDate = new Date(today.getFullYear(), 11, 31);
      endDate.setHours(23, 59, 59, 999);
    }
    return tasks.filter(task => {
      const d = new Date(task.deadline);
      return d >= startDate && d <= endDate;
    });
  };

  // --- Priority Logic: Match Workspace Table Size and Casing ---
  const renderPriorityFlag = (priority: string) => {
    const flagSrc = {
      High: '/Flag.svg', 
      Mid: '/Flag-2.svg',
      Low: '/Flag-3.svg'
    }[priority as 'High' | 'Mid' | 'Low'];

    return (
      <div className="flex items-center gap-2">
        <img src={flagSrc} alt={`${priority} priority`} className="w-4 h-4 object-contain" />
        <span className="text-sm font-medium text-gray-700 capitalize">{priority}</span>
      </div>
    );
  };

  // --- Status Display: Borders match Font Color ---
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

  // --- Deadline Logic: "X Days Overdue!" and standard casing ---
  const renderDeadlineContent = (task: Task) => {
    const deadlineDate = new Date(task.deadline);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(deadlineDate.getFullYear(), deadlineDate.getMonth(), deadlineDate.getDate());
    const diffDays = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (task.status === 'Completed') {
      const isLate = target < today; 
      return (
        <span className={`text-sm font-medium ${isLate ? 'text-red-600' : 'text-green-600'}`}>
          {isLate ? 'Late' : 'On time'}
        </span>
      );
    }

    if (diffDays < 0) {
      const days = Math.abs(diffDays);
      return <span className="text-red-600 font-bold text-sm">{days} {days === 1 ? 'Day' : 'Days'} Overdue!</span>;
    }

    return <span className="text-gray-700 text-sm font-medium">{deadlineDate.toLocaleDateString('en-GB')}</span>;
  };

  const renderSection = (tasks: Task[], title: string, key: keyof typeof expanded, isSpecialSection = false) => {
    const deadlineHeaderLabel = isSpecialSection ? "Deadline Status" : "Deadline";
    const timeSuffix = filter === 'all' ? '' : ` this ${filter}`;
    
    const emptyMessages: Record<string, string> = {
      overdue: `No tasks overdue${timeSuffix}`,
      inProgress: `No tasks in progress${timeSuffix}`,
      todo: `No tasks to-do${timeSuffix}`,
      completed: `No tasks completed${timeSuffix}`
    };

    return (
      <div className="mb-6 bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
          <button 
            onClick={() => setExpanded(prev => ({ ...prev, [key]: !prev[key] }))}
            className="flex items-center gap-2 text-sm font-bold text-gray-700 outline-none"
          >
            {expanded[key] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            <div className={`w-1 h-4 rounded-full ${isSpecialSection && key === 'overdue' ? 'bg-red-500' : 'bg-blue-500'}`} />
            {title}
            <span className="bg-white border border-gray-300 text-gray-600 px-2 py-0.5 rounded-full text-[10px]">
              ({tasks.length})
            </span>
          </button>
        </div>

        {expanded[key] && (
          <div className="w-full">
            {/* MOBILE CARD VIEW */}
            <div className="md:hidden flex flex-col gap-4 p-4 bg-gray-50/30">
              {tasks.length === 0 ? (
                <p className="text-xs font-bold text-gray-400 text-center py-6 italic">{emptyMessages[key]}</p>
              ) : (
                tasks.map((task) => {
                  const statusInfo = getStatusDisplay(task);
                  return (
                    <div key={task.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">Task Title</p>
                        <h4 className="text-sm text-gray-950 font-bold leading-tight">{task.task}</h4>
                      </div>
                      <div className="grid grid-cols-2 gap-y-4 border-t border-gray-50 pt-4">
                        <div>
                          <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Status</span>
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border ${statusInfo.classes}`}>{statusInfo.label}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Type</span>
                          <span className="text-sm font-medium text-gray-950">{task.type}</span>
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Priority</span>
                          {renderPriorityFlag(task.priority)}
                        </div>
                        <div>
                          <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">{deadlineHeaderLabel}</span>
                          {renderDeadlineContent(task)}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* DESKTOP TABLE VIEW */}
            <div className="hidden md:block overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 border-collapse">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase border-x border-gray-100">Task Title</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase border-x border-gray-100">Status</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase border-x border-gray-100">Type</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase border-x border-gray-100">Priority</th>
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 uppercase border-x border-gray-100">{deadlineHeaderLabel}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {tasks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm font-medium text-gray-400 italic bg-gray-50/20 border-x border-gray-100">{emptyMessages[key]}</td>
                    </tr>
                  ) : (
                    tasks.map((task) => {
                      const statusInfo = getStatusDisplay(task);
                      return (
                        <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-sm font-bold text-gray-950 border-x border-gray-100">{task.task}</td>
                          <td className="px-6 py-4 border-x border-gray-100">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusInfo.classes}`}>{statusInfo.label}</span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-950 border-x border-gray-100">{task.type}</td>
                          <td className="px-6 py-4 border-x border-gray-100">{renderPriorityFlag(task.priority)}</td>
                          <td className="px-6 py-4 border-x border-gray-100">{renderDeadlineContent(task)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  const filteredData = getFilteredTasks(allTasks);
  const overdueTasks = filteredData.filter(task => new Date(task.deadline) < now && task.status !== 'Completed');
  const inProgressTasks = filteredData.filter(task => task.status === 'In Progress' && new Date(task.deadline) >= now);
  const completedTasks = filteredData.filter(task => task.status === 'Completed');
  const todoTasks = filteredData.filter(task => task.status === 'To-do' && new Date(task.deadline) >= now);

  return (
    <div className="p-4" onClick={() => setIsFilterOpen(false)}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Tasks Overview</h2>
        <div className="relative">
          <button 
            onClick={(e) => { e.stopPropagation(); setIsFilterOpen(!isFilterOpen); }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-gray-700"
          >
            <Calendar size={16} />
            {filter === 'all' ? 'All Time' : `This ${filter.charAt(0).toUpperCase() + filter.slice(1)}`}
            <ChevronDown size={14} />
          </button>
          {isFilterOpen && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-xl z-20">
              {['all', 'week', 'month', 'year'].map((f) => (
                <button 
                  key={f} 
                  onClick={() => { setFilter(f as any); setIsFilterOpen(false); }}
                  className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 capitalize"
                >
                  {f === 'all' ? 'All Time' : `This ${f}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {renderSection(overdueTasks, 'Tasks Overdue', 'overdue', true)}
      {renderSection(inProgressTasks, 'Tasks In Progress', 'inProgress', false)}
      {renderSection(todoTasks, 'Tasks To-Do', 'todo', false)}
      {renderSection(completedTasks, 'Tasks Completed', 'completed', true)}
    </div>
  );
};

export default Tasks;