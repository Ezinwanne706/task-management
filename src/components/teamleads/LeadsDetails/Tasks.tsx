'use client';

import React, { useState, useRef, useEffect } from 'react';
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

const Tasks: React.FC<TasksProps> = ({ lead, onClose, setCurrentView }) => {
  
  const allTasks = lead.projects.flatMap(project => project.tasks);

  const now = new Date();

  const [filter, setFilter] = useState<'all' | 'week' | 'month' | 'year'>('all');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getFilteredTasks = (tasks: Task[], filterType: 'all' | 'week' | 'month' | 'year') => {
    if (filterType === 'all') return tasks;
    
    const today = new Date();
    let startDate: Date;
    let endDate: Date;
    
    if (filterType === 'week') {
      const dayOfWeek = today.getDay(); // 0 = Sunday
      startDate = new Date(today);
      startDate.setDate(today.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (filterType === 'month') {
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
    } else { // year
      startDate = new Date(today.getFullYear(), 0, 1);
      endDate = new Date(today.getFullYear(), 11, 31);
      endDate.setHours(23, 59, 59, 999);
    }
    
    return tasks.filter(task => {
      const taskDate = new Date(task.deadline);
      return taskDate >= startDate && taskDate <= endDate;
    });
  };

  const filteredTasks = getFilteredTasks(allTasks, filter);

  const overdueTasks = filteredTasks.filter(task => new Date(task.deadline) < now && task.status !== 'Completed');
  const inProgressTasks = filteredTasks.filter(task => task.status === 'In Progress' && new Date(task.deadline) >= now);
  const completedTasks = filteredTasks.filter(task => task.status === 'Completed');
  const todoTasks = filteredTasks.filter(task => task.status === 'To-do' && new Date(task.deadline) >= now);

  const [expanded, setExpanded] = useState({
    overdue: true,
    inProgress: true,
    completed: true,
    todo: true,
  });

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
      return date.toLocaleDateString('en-GB'); 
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
      return 'text-red-600 bg-red-100 border border-red-500'; 
    }
    
    switch (task.status) {
      case 'To-do':
        return 'text-gray-600 bg-gray-100';
      case 'In Progress':
        return 'text-blue-600 bg-blue-100';
      case 'Completed':
        return 'text-green-600 bg-green-100';
      default:
        return '';
    }
  };

  const getPriorityFlag = (priority: string) => {
    const flagSrc = {
      High: '/Flag.svg', 
      Mid: '/Flag-2.svg', 
      Low: '/Flag-3.svg', 
    }[priority];
    return <img src={flagSrc} alt={`${priority} priority flag`} className="inline w-4 h-4 mr-1" />;
  };

  const getHeaderIcon = (key: keyof typeof expanded) => {
    const iconSrc = {
      overdue: '/Rectangle 1896-3.svg',
      inProgress: '/Rectangle 1896-2.svg',
      completed: '/Rectangle 1896-2.svg',
      todo: '/Rectangle 1896-2.svg',
    }[key];
    return <img src={iconSrc} alt={`${key} icon`} className="inline w-4 h-4 mr-1" />;
  };

  const renderTable = (tasks: Task[], title: string, key: keyof typeof expanded, deadlineHeader: string = 'Deadline') => (
    <div className="mb-8">
      <h3 
        className="text-lg font-semibold mb-2 cursor-pointer flex items-center bg-gray-200 rounded p-1"
        onClick={() => setExpanded(prev => ({ ...prev, [key]: !prev[key] }))}
      >
        {expanded[key] ? <ChevronDown className="inline w-3 h-3 ml-1 mr-1" /> : <ChevronRight className="inline w-3 h-3 ml-1 mr-1" />}
        {getHeaderIcon(key)}
        {title} 
        <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded ml-2">{tasks.length}</span>
      </h3>
      {expanded[key] && (
        tasks.length === 0 ? (
          <p>No tasks available.</p>
        ) : (
          <table className="w-full border-collapse shadow-lg bg-white rounded-lg overflow-hidden">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="border-r border-gray-200 p-2 text-sm">Task</th>
                <th className="border-r border-gray-200 p-2 text-sm">Status</th>
                <th className="border-r border-gray-200 p-2 text-sm">Type</th>
                <th className="border-r border-gray-200 p-2 text-sm">Priority</th>
                <th className="p-2 text-sm">{deadlineHeader}</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task, index) => (
                <tr key={task.id} className={`border-b border-gray-200 ${index === tasks.length - 1 ? 'border-b-0' : ''}`}>
                  <td className="border-r border-gray-200 p-2">{task.task}</td>
                  <td className="border-r border-gray-200 p-2">
                    <span className={`px-2 py-1 rounded-full border ${getStatusClass(task)}`}>
                      {getDisplayStatus(task)}
                    </span>
                  </td>
                  <td className="border-r border-gray-200 p-2">{task.type}</td>
                  <td className="border-r border-gray-200 p-2">{getPriorityFlag(task.priority)}{task.priority}</td>
                  <td className="p-2">{formatDate(task)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
    </div>
  );

  const filterOptions = [
    { value: 'all', label: 'All' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'year', label: 'This Year' },
  ];

  const currentFilterLabel = filterOptions.find(option => option.value === filter)?.label || 'All';

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Tasks Overview</h2>
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Calendar className="w-4 h-4 mr-2" />
            {currentFilterLabel}
            <ChevronDown className="w-4 h-4 ml-2" />
          </button>
          {isDropdownOpen && (
            <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-300 rounded-md shadow-lg z-10">
              {filterOptions.map(option => (
                <button
                  key={option.value}
                  onClick={() => {
                    setFilter(option.value as 'all' | 'week' | 'month' | 'year');
                    setIsDropdownOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:outline-none"
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {renderTable(overdueTasks, 'Tasks Overdue', 'overdue', 'Deadline Status')}
      {renderTable(inProgressTasks, 'Tasks In Progress', 'inProgress')}
      {renderTable(completedTasks, 'Tasks Completed', 'completed', 'Deadline Status')}
      {renderTable(todoTasks, 'Tasks To-Do', 'todo')}
    </div>
  );
};

export default Tasks;