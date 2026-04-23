'use client';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronDown, ChevronRight, Flag, Pencil, Trash2, MoreVertical, Loader2 } from 'lucide-react';
import { Task } from '@/utils/types';
import { isAfter, startOfDay } from 'date-fns'; // Recommended for cleaner date comparisons

interface TableProps {
  title: string; 
  tasks: Task[]; 
  count?: number; 
  isExpanded: boolean; 
  onToggleExpansion: () => void;
  openMenuId: string | null; 
  onToggleMenu: (id: string | null) => void;
  onEditTask: (task: Task) => void; 
  onDeleteTask: (id: string) => void; 
  onToggleCompleted: (id: string) => void;
  isProcessingId: string | null; 
  icon?: string; 
  iconSize?: number;
  accentColor?: string;
}

export default function Table({
  title, 
  tasks, 
  count, 
  isExpanded, 
  onToggleExpansion, 
  openMenuId, 
  onToggleMenu,
  onEditTask, 
  onDeleteTask, 
  onToggleCompleted, 
  isProcessingId, 
  icon, 
  accentColor = "bg-gray-100",
  iconSize = 6 
  
}: TableProps) {
  const [dropPos, setDropPos] = useState({ top: 0, left: 0 });
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (openMenuId && menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onToggleMenu(null);
      }
    };

    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId, onToggleMenu]);

  if (tasks.length === 0) return null;

  const formatEnum = (str: string) => str?.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'TO_DO': return 'bg-gray-100 text-gray-700 border-gray-300';
      case 'IN_PROGRESS': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'COMPLETED': return 'bg-green-50 text-green-700 border-green-200'; 
      case 'OVERDUE': return 'bg-red-50 text-red-700 border-red-200'; // Red styling for overdue
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const getPriorityStyles = (priority: string) => {
    switch (priority) {
      case 'HIGH': return { bg: 'bg-red-50 text-red-700 border-red-100', color: '#dc2626' };
      case 'MEDIUM': 
      case 'MID': 
        return { bg: 'bg-orange-50 text-orange-700 border-orange-100', color: '#d97706' };
      case 'LOW': return { bg: 'bg-green-50 text-green-700 border-green-100', color: '#16a34a' };
      default: return { bg: 'bg-gray-50 text-gray-600 border-gray-100', color: '#6b7280' };
    }
  };

  const renderDueDate = (task: Task, isOverdue: boolean) => {
    if (!task.deadline) return <span className="text-gray-400">No date</span>;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.deadline);
    due.setHours(0, 0, 0, 0);
    const isToday = due.getTime() === today.getTime();
    
    if (task.taskStatus !== 'COMPLETED' && isToday) {
      return (
        <div className="flex items-center gap-1">
          <span className="text-red-500 font-bold whitespace-nowrap">Today</span>
          <Image src="/Clock Circle.svg" alt="clock" width={16} height={16} />
        </div>
      );
    }

    return (
      <span className={`${isOverdue ? 'text-red-600 font-bold' : 'text-gray-500 font-medium'} whitespace-nowrap`}>
        {due.toLocaleDateString('en-GB')}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8 border border-gray-300">
      <div className="px-6 py-3 bg-gray-100 border-b border-gray-300 flex items-center justify-between">
        <button onClick={onToggleExpansion} className="flex items-center gap-2 text-sm font-bold text-gray-700">
          {isExpanded ? <ChevronDown size={18}/> : <ChevronRight size={18}/>}
          {icon && <Image src={icon} alt="section-icon" width={iconSize} height={iconSize} />}
          <span className="flex items-center gap-2">
            {title}
            <span className="bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded-full text-xs font-bold">
              {count ?? tasks.length}
            </span>
          </span>
        </button>
      </div>

      {isExpanded && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse border-spacing-0">
            <thead>
              <tr className="bg-gray-50 text-xs font-bold text-gray-500 border-b border-gray-300">
                <th className="px-4 py-4 w-10"></th>
                <th className="px-6 py-4">Task Title</th>
                <th className="px-6 py-4 w-40">Status</th>
                <th className="px-6 py-4 hidden md:table-cell w-32">Type</th>
                <th className="px-6 py-4 hidden md:table-cell w-36">Priority</th>
                <th className="px-6 py-4 w-40">Deadline</th>
                <th className="px-6 py-4 text-right w-20">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300">
              {tasks.map((task) => {
                const pStyle = getPriorityStyles(task.taskPriority);
                const isCompleted = task.taskStatus === 'COMPLETED'; 
                const isProcessing = isProcessingId === task.id; 

                // OVERDUE LOGIC:
                let effectiveStatus = task.taskStatus;
                let isOverdue = false;
                
                if (!isCompleted && task.deadline) {
                  const today = startOfDay(new Date());
                  const deadlineDate = startOfDay(new Date(task.deadline));
                  if (isAfter(today, deadlineDate)) {
                    effectiveStatus = 'OVERDUE';
                    isOverdue = true;
                  }
                }

                return (
                  <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 border-r border-gray-300 text-center">
                      <div className="flex items-center justify-center min-h-[20px]">
                        {isProcessing ? (
                          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                        ) : (
                          <input
                            type="checkbox"
                            checked={isCompleted}
                            onChange={() => task.id && onToggleCompleted(task.id)}
                            className="h-5 w-5 rounded border-gray-300 text-blue-600 cursor-pointer disabled:opacity-50"
                          />
                        )}
                      </div>
                    </td>
                    <td className={`px-6 py-4 text-sm font-semibold border-r border-gray-300 ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                      {task.title}
                    </td>
                    <td className="px-6 py-4 border-r border-gray-300">
                      <span className={`inline-flex items-center justify-center px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${getStatusClasses(effectiveStatus)}`}>
                        {formatEnum(effectiveStatus)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 border-r border-gray-300 hidden md:table-cell">
                      {formatEnum(task.taskType)}
                    </td>
                    <td className="px-6 py-4 border-r border-gray-300 hidden md:table-cell">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-bold ${pStyle.bg}`}>
                        <Flag size={12} fill={pStyle.color} stroke={pStyle.color} className="shrink-0" />
                        <span className="whitespace-nowrap">{task.taskPriority}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm border-r border-gray-300">
                      {renderDueDate(task, isOverdue)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        disabled={isProcessing}
                        onClick={(e) => {
                          e.stopPropagation(); 
                          const r = e.currentTarget.getBoundingClientRect();
                          setDropPos({ top: r.bottom + window.scrollY, left: r.left - 100 });
                          onToggleMenu(openMenuId === task.id ? null : (task.id ?? null));
                        }}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <MoreVertical className="w-4 h-4 border border-gray-500 rounded-sm " />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {openMenuId && tasks.some(t => t.id === openMenuId) && createPortal(
        <div 
          ref={menuRef}
          style={{ position: 'absolute', top: dropPos.top + 5, left: dropPos.left, zIndex: 1000 }}
          className="w-32 bg-white border border-gray-200 rounded-xl shadow-xl py-2 flex flex-col"
        >
          <button 
            onClick={() => { 
              const t = tasks.find(x => x.id === openMenuId); 
              if(t) onEditTask(t); 
              onToggleMenu(null); 
            }} 
            className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b-gray-100 border-b"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
          <button 
            onClick={() => { 
              onDeleteTask(openMenuId); 
              onToggleMenu(null); 
            }} 
            className="flex items-center gap-2 w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}