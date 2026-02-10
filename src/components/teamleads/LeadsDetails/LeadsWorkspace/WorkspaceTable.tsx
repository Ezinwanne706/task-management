'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface Task {
  id: number;
  task: string;
  status: 'To-do' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Mid' | 'High';
  deadline: string;
  type: 'Personal' | 'Project';
}

interface WorkspaceTableProps {
  tasks: Task[];
}

const WorkspaceTable: React.FC<WorkspaceTableProps> = ({ tasks }) => {
  const now = new Date();
  const [statusFilter, setStatusFilter] = useState<'all' | 'To-do' | 'In Progress' | 'Completed' | 'Overdue'>('all');
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTasks = Array.isArray(tasks) ? tasks.filter(task => {
    if (statusFilter === 'all') return true;
    const deadline = new Date(task.deadline);
    const isOverdue = deadline < now && task.status !== 'Completed';
    if (statusFilter === 'Overdue') return isOverdue;
    return task.status === statusFilter;
  }) : [];

  const statusFilterOptions = [
    { value: 'all', label: 'All' },
    { value: 'To-do', label: 'To-do' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Overdue', label: 'Overdue' },
  ];

  const getPriorityFlag = (priority: string) => {
    const flagSrc = { High: '/Flag.svg', Mid: '/Flag-2.svg', Low: '/Flag-3.svg' }[priority as 'High' | 'Mid' | 'Low'];
    return <img src={flagSrc} alt={`${priority} priority`} className="inline w-4 h-4 mr-1" />;
  };

  const formatDate = (task: Task) => {
    const date = new Date(task.deadline);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    if (task.status === 'Completed') {
      return date < now ? 'On Time' : <span className="text-red-600">Late</span>;
    }
    if (date < now) {
      const daysOverdue = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      return <span className="text-red-600">{daysOverdue} Days Overdue!</span>;
    }
    if (date.toDateString() === today.toDateString()) {
      return <span className="text-red-600">Today <img src="/Clock Circle.svg" alt="clock" className="inline w-4 h-4 ml-1" /></span>;
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return <span className="text-red-600">Tomorrow</span>;
    } else {
      return date.toLocaleDateString('en-GB');
    }
  };

  const getDisplayStatus = (task: Task) => {
    const deadline = new Date(task.deadline);
    return (deadline < now && task.status !== 'Completed') ? 'Overdue' : task.status;
  };

  const getStatusClass = (task: Task) => {
    const isOverdue = new Date(task.deadline) < now && task.status !== 'Completed';
    if (isOverdue) return 'text-red-600 bg-red-100 border border-red-500 whitespace-nowrap'; 
    switch (task.status) {
      case 'To-do': return 'text-gray-600 bg-gray-100 whitespace-nowrap';
      case 'In Progress': return 'text-blue-600 bg-blue-100 whitespace-nowrap';
      case 'Completed': return 'text-green-600 bg-green-100 whitespace-nowrap';
      default: return 'whitespace-nowrap';
    }
  };

  return (
    <div className="w-full">
      {/* Header Row: Only the Filter on the far right */}
      <div className="flex justify-end mb-4 px-1">
        <div className="relative" ref={statusDropdownRef}>
          <button 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation(); 
              setIsStatusDropdownOpen(!isStatusDropdownOpen);
            }} 
            className="flex items-center px-3 py-1.5 rounded-md border border-gray-200 bg-white text-sm text-gray-700 hover:bg-gray-50 focus:outline-none"
          >
            {statusFilterOptions.find(o => o.value === statusFilter)?.label} <ChevronDown className="w-3 h-3 ml-1" />
          </button>
          
          {isStatusDropdownOpen && (
            <div 
              onClick={(e) => e.stopPropagation()} 
              className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-md shadow-lg z-50 overflow-hidden"
            >
              {statusFilterOptions.map(option => (
                <button
                  key={option.value}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setStatusFilter(option.value as any);
                    setIsStatusDropdownOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MOBILE VIEW (Cards) */}
      <div className="block md:hidden space-y-4">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <div key={task.id} className="bg-white p-4 rounded-lg border border-gray-100 shadow-md">
              <div className="flex justify-between items-start mb-3">
                <span className="font-bold text-gray-800">{task.task}</span>
                <span className={`px-2 py-1 rounded-full border text-[10px] font-bold ${getStatusClass(task)}`}>
                  {getDisplayStatus(task)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-gray-50">
                <div><span className="text-gray-400 block mb-1">Type</span>{task.type}</div>
                <div><span className="text-gray-400 block mb-1">Priority</span>{getPriorityFlag(task.priority)}{task.priority}</div>
                <div className="col-span-2"><span className="text-gray-400 block mb-1">Deadline</span>{formatDate(task)}</div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center p-8 text-gray-400 bg-gray-50 rounded-lg">
            No {statusFilter === 'all' ? '' : statusFilter.toLowerCase()} tasks available.
          </div>
        )}
      </div>

      {/* DESKTOP VIEW (Table with faint column lines) */}
      <div className="hidden md:block overflow-hidden rounded-lg border border-gray-100 shadow-lg bg-white">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="p-3 text-sm font-semibold text-left border-r border-gray-100">Task Title</th>
              <th className="p-3 text-sm font-semibold text-left border-r border-gray-100">Status</th>
              <th className="p-3 text-sm font-semibold text-left border-r border-gray-100">Type</th>
              <th className="p-3 text-sm font-semibold text-left border-r border-gray-100">Priority</th>
              <th className="p-3 text-sm font-semibold text-left">Deadline</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task, index) => (
                <tr key={task.id} className={`hover:bg-gray-50/50 transition-colors border-b border-gray-100 ${index === filteredTasks.length - 1 ? 'border-b-0' : ''}`}>
                  <td className="p-3 text-sm border-r border-gray-100">{task.task}</td>
                  <td className="p-3 text-sm border-r border-gray-100">
                    <span className={`px-2 py-1 rounded-full border ${getStatusClass(task)}`}>
                      {getDisplayStatus(task)}
                    </span>
                  </td>
                  <td className="p-3 text-sm border-r border-gray-100">{task.type}</td>
                  <td className="p-3 text-sm border-r border-gray-100">{getPriorityFlag(task.priority)}{task.priority}</td>
                  <td className="p-3 text-sm">{formatDate(task)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center p-8 text-gray-400">
                  No {statusFilter === 'all' ? '' : statusFilter.toLowerCase()} tasks available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkspaceTable;