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
  const [statusFilter, setStatusFilter] = useState<'all' | 'To-do' | 'In Progress' | 'Completed'>('all');
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    console.log('Dropdown state changed:', isStatusDropdownOpen);
  }, [isStatusDropdownOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
        console.log('Click outside detected, closing dropdown');
        setIsStatusDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Ensure tasks is an array to prevent runtime errors
  const filteredTasks = Array.isArray(tasks) ? (statusFilter === 'all' ? tasks : tasks.filter(task => task.status === statusFilter)) : [];

  const statusFilterOptions = [
    { value: 'all', label: 'All' },
    { value: 'To-do', label: 'To-do' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Completed', label: 'Completed' },
  ];

  const currentStatusFilterLabel = statusFilterOptions.find(option => option.value === statusFilter)?.label || 'All';

  const getPriorityFlag = (priority: string) => {
    const flagSrc = {
      High: '/Flag.svg', 
      Mid: '/Flag-2.svg', 
      Low: '/Flag-3.svg', 
    }[priority];
    return <img src={flagSrc} alt={`${priority} priority flag`} className="inline w-4 h-4 mr-1" />;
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
      // Fixed: Use .getTime() to convert Date objects to numbers for arithmetic
      const daysOverdue = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
      return <span className="text-red-600">{daysOverdue} Days Overdue!</span>;
    }
    
    if (date.toDateString() === today.toDateString()) {
      return (
        <span className="text-red-600">
          Today <img src="/Clock Circle.svg" alt="alarm clock" className="inline w-4 h-4 ml-1" />
        </span>
      );
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return <span className="text-red-600">Tomorrow</span>;
    } else {
      return date.toLocaleDateString('en-GB'); // British format: DD/MM/YYYY
    }
  };

  const getDisplayStatus = (task: Task) => {
    const deadline = new Date(task.deadline);
    const isOverdue = deadline < now && task.status !== 'Completed';
    if (isOverdue) {
      return 'Overdue';
    }
    return task.status;
  };

  const getStatusClass = (task: Task) => {
    const deadline = new Date(task.deadline);
    const isOverdue = deadline < now && task.status !== 'Completed';
    
    if (isOverdue) {
      return 'text-red-600 bg-red-100 border border-red-500 whitespace-nowrap'; 
    }
    
    switch (task.status) {
      case 'To-do':
        return 'text-gray-600 bg-gray-100 whitespace-nowrap';
      case 'In Progress':
        return 'text-blue-600 bg-blue-100 whitespace-nowrap';
      case 'Completed':
        return 'text-green-600 bg-green-100 whitespace-nowrap';
      default:
        return 'whitespace-nowrap';
    }
  };

  return (
    <div className="relative overflow-hidden rounded-lg">
      <table className="w-full border-collapse shadow-lg bg-white">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="p-2 text-sm">Task</th>
            <th className="p-2 text-sm relative">
              <button 
                onClick={(e) => {
                  e.stopPropagation(); // Prevent event bubbling to parent
                  console.log('Status button clicked');
                  setIsStatusDropdownOpen(!isStatusDropdownOpen);
                }} 
                className="flex items-center px-2 py-1 rounded-md bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Status
                <ChevronDown className="w-3 h-3 ml-1" />
              </button>
              {isStatusDropdownOpen && (
                <div 
                  ref={statusDropdownRef}
                  className="absolute top-full left-0 mt-1 w-32 bg-white bg-opacity-80 rounded-md shadow-lg z-10"
                >
                  {statusFilterOptions.map(option => (
                    <button
                      key={option.value}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent event bubbling to parent
                        setStatusFilter(option.value as 'all' | 'To-do' | 'In Progress' | 'Completed');
                        setIsStatusDropdownOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:outline-none"
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </th>
            <th className="p-2 text-sm">Type</th>
            <th className="p-2 text-sm">Priority</th>
            <th className="p-2 text-sm">Deadline</th>
          </tr>
        </thead>
        <tbody>
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task, index) => (
              <tr key={task.id} className={`border-b border-gray-100 ${index === filteredTasks.length - 1 ? 'border-b-0' : ''}`}>
                <td className="border-r border-gray-100 p-2">{task.task}</td>
                <td className="border-r border-gray-100 p-2">
                  <span className={`px-2 py-1 rounded-full border ${getStatusClass(task)}`}>
                    {getDisplayStatus(task)}
                  </span>
                </td>
                <td className="border-r border-gray-100 p-2">{task.type}</td>
                <td className="border-r border-gray-100 p-2">{getPriorityFlag(task.priority)}{task.priority}</td>
                <td className="p-2">{formatDate(task)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="text-center p-4 text-gray-500">
                No tasks available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default WorkspaceTable;