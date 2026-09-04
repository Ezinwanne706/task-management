'use client';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronDown, ChevronRight, Pencil, Trash2, MoreVertical, Loader2 } from 'lucide-react';
import { Task } from '@/utils/types';
import { isAfter, startOfDay } from 'date-fns';
import CustomTable from '@/components/common/CustomTable2';
import { Column } from '@/components/common/CustomTable2';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';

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

const formatEnum = (str: string) => str?.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());

const mapStatusToDisplay = (status: string) => {
  switch(status) {
    case 'TO_DO': return 'TO_DO';
    case 'IN_PROGRESS': return 'IN_PROGRESS';
    case 'COMPLETED': return 'COMPLETED';
    case 'OVERDUE': return 'OVERDUE';
    default: return 'TO_DO';
  }
};

const mapPriorityToDisplay = (priority: string) => {
  switch(priority) {
    case 'HIGH': return 'HIGH';
    case 'MEDIUM':
    case 'MID': return 'MID';
    case 'LOW': return 'LOW';
    default: return 'LOW';
  }
};

interface ProcessedTask extends Task {
  effectiveStatus: string;
  isOverdue: boolean;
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

  const renderDueDate = (task: ProcessedTask, isOverdue: boolean) => {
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

  // Process tasks with effective status for overdue
  const processedTasks: ProcessedTask[] = tasks.map(task => {
    let effectiveStatus = task.taskStatus;
    let isOverdue = false;
    
    if (task.taskStatus !== 'COMPLETED' && task.deadline) {
      const today = startOfDay(new Date());
      const deadlineDate = startOfDay(new Date(task.deadline));
      if (isAfter(today, deadlineDate)) {
        effectiveStatus = 'OVERDUE';
        isOverdue = true;
      }
    }

    return { ...task, effectiveStatus, isOverdue };
  });

  const columns: Column<ProcessedTask>[] = [
    {
      key: 'checkbox',
      header: '',
      cellClassName: 'w-12',
      render: (value, row) => {
        const isCompleted = row.taskStatus === 'COMPLETED';
        const isProcessing = isProcessingId === row.id;
        return (
          <div className="flex items-center justify-center min-h-[20px]">
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
            ) : (
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={() => row.id && onToggleCompleted(row.id)}
                className="h-5 w-5 rounded border-gray-300 text-blue-600 cursor-pointer disabled:opacity-50"
              />
            )}
          </div>
        );
      },
    },
    {
      key: 'title',
      header: 'Task Title',
      render: (value, row) => {
        const isCompleted = row.taskStatus === 'COMPLETED';
        return (
          <span className={`text-sm font-semibold ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
            {row.title}
          </span>
        );
      },
    },
    {
      key: 'effectiveStatus',
      header: 'Status',
      cellClassName: 'w-40',
      render: (value, row) => (
        <StatusBadge status={mapStatusToDisplay(row.effectiveStatus) as any} />
      ),
    },
    {
      key: 'taskType',
      header: 'Type',
      cellClassName: 'hidden md:table-cell w-32',
      render: (value, row) => (
        <span className="text-sm text-gray-500">{formatEnum(row.taskType)}</span>
      ),
    },
    {
      key: 'taskPriority',
      header: 'Priority',
      cellClassName: 'hidden md:table-cell w-36',
      render: (value, row) => (
        <PriorityBadge priority={mapPriorityToDisplay(row.taskPriority) as any} />
      ),
    },
    {
      key: 'deadline',
      header: 'Deadline',
      cellClassName: 'w-40',
      render: (value, row) => renderDueDate(row, row.isOverdue),
    },
    {
      key: 'options',
      header: 'Options',
      cellClassName: 'text-right w-20',
      render: (value, row) => (
        <button 
          disabled={isProcessingId === row.id}
          onClick={(e) => {
            e.stopPropagation(); 
            const r = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
            setDropPos({ top: r.bottom + window.scrollY, left: r.left - 100 });
            onToggleMenu(openMenuId === row.id ? null : (row.id ?? null));
          }}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
        >
          <MoreVertical className="w-4 h-4 border border-gray-500 rounded-sm" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-0 bg-white rounded-xl shadow-sm overflow-hidden mb-8 border border-gray-300">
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
        <CustomTable
          data={processedTasks}
          columns={columns}
          rowKey={(row) => row.id || ''}
          emptyMessage="No tasks found"
        />
      )}

      {openMenuId && processedTasks.some(t => t.id === openMenuId) && createPortal(
        <div 
          ref={menuRef}
          style={{ position: 'absolute', top: dropPos.top + 5, left: dropPos.left, zIndex: 1000 }}
          className="w-32 bg-white border border-gray-200 rounded-xl shadow-xl py-2 flex flex-col"
        >
          <button 
            onClick={() => { 
              const t = processedTasks.find(x => x.id === openMenuId); 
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