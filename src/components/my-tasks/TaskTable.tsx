import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronDown, ChevronRight, Flag } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: string;
  dueDate: string;
  status: string;
  type: string;
  completed: boolean;
}

interface TableProps {
  title: string;
  tasks: Task[];
  isExpanded: boolean;
  onToggleExpansion: () => void;
  openMenuId: string | null;
  onToggleMenu: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onToggleCompleted: (id: string) => void;
  onToggleAllCompleted: () => void;
  showEmptyState?: boolean;
  icon?: string; 
  iconSize?: number;
}

export default function Table({
  title,
  tasks,
  isExpanded,
  onToggleExpansion,
  openMenuId,
  onToggleMenu,
  onEditTask,
  onDeleteTask,
  onToggleCompleted,
  onToggleAllCompleted,
  showEmptyState = false,
  icon,
  iconSize = 16, 
}: TableProps) {
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number } | null>(null);

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'To-Do':
        return 'bg-gray-100 text-gray-700 border border-gray-300';
      case 'In Progress':
        return 'bg-blue-100 text-blue-700 border border-blue-300';
      case 'Completed':
        return 'bg-green-100 text-green-700 border border-green-300';
      case 'Overdue':
        return 'bg-red-100 text-red-700 border border-red-300';
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-300';
    }
  };

  const getPriorityClasses = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-700 border border-red-300';
      case 'medium':
      case 'mid':
        return 'bg-yellow-100 text-yellow-700 border border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-700 border border-green-300';
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return '#dc2626'; 
      case 'medium':
      case 'mid':
        return '#d97706'; 
      case 'low':
        return '#16a34a'; 
      default:
        return '#6b7280'; 
    }
  };

  const allCompleted = tasks.length > 0 && tasks.every(task => task.completed);

  const renderDueDate = (task: Task) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const due = new Date(task.dueDate);
    const isToday = due.toDateString() === today.toDateString();
    const isTomorrow = due.toDateString() === tomorrow.toDateString();

    if (!task.completed && isToday) {
      return (
        <div className="flex items-center">
          <span className="text-red-500 font-medium ml-1">Today</span>
          <Image src="/Clock Circle.svg" alt="alarm" width={16} height={16} />
        </div>
      );
    } else if (!task.completed && isTomorrow) {
      return <span className="text-red-500 font-medium">Tomorrow</span>;
    } else {
      return <span className="text-gray-500">{new Date(task.dueDate).toLocaleDateString('en-GB')}</span>;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden mb-6 min-w-full">
      <div className="px-6 py-3 bg-gray-100 border-b border-gray-200 flex items-center gap-2">
        <button
          onClick={onToggleExpansion}
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
        >
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          {icon && <Image src={icon} alt="icon" width={iconSize} height={iconSize} />} 
          {title}
          <span className="bg-blue-100 text-blue-600 border border-blue-300 px-2 py-0.5 rounded-full text-xs font-medium">
            ({tasks.length})
          </span>
        </button>
      </div>
      {isExpanded && (
        <div className="overflow-x-auto">
          {showEmptyState && tasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No tasks yet. Create your first task!</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-black tracking-wider hidden sm:table-cell">
                    <input
                      type="checkbox"
                      checked={allCompleted}
                      onChange={onToggleAllCompleted} 
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                  </th>
                  <th className="w-auto px-6 py-3 text-left text-xs font-medium text-black tracking-wider">
                    Task Title
                  </th>
                  <th className="w-32 px-6 py-3 text-left text-xs font-medium text-black tracking-wider">
                    Status
                  </th>
                  <th className="w-32 px-6 py-3 text-left text-xs font-medium text-black tracking-wider hidden sm:table-cell">
                    Type
                  </th>
                  <th className="w-32 px-6 py-3 text-left text-xs font-medium text-black tracking-wider hidden sm:table-cell">
                    Priority
                  </th>
                  <th className="w-32 px-6 py-3 text-left text-xs font-medium text-black tracking-wider">
                    Deadline
                  </th>
                  <th className="w-20 px-6 py-3 text-left text-xs font-medium text-black tracking-wider">
                    Options
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm border-r border-gray-200 hidden sm:table-cell">
                      <input
                        type="checkbox"
                        checked={task.completed} 
                        onChange={() => onToggleCompleted(task.id)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-200">
                      {task.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm border-r border-gray-200">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusClasses(task.status)}`}>
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 border-r border-gray-200 hidden sm:table-cell">
                      {task.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm border-r border-gray-200 hidden sm:table-cell">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityClasses(task.priority)}`}>
                        <Flag size={12} className="mr-1" style={{ color: getPriorityColor(task.priority) }} />
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm border-r border-gray-200">
                      {renderDueDate(task)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium relative">
                      <button
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const dropdownWidth = 160; 
                          const dropdownHeight = 80; 
                          let left = rect.right + 10;
                          let top = rect.top;

                          
                          if (left + dropdownWidth > window.innerWidth) {
                            left = rect.left - dropdownWidth - 10; 
                          }

                          if (top + dropdownHeight > window.innerHeight) {
                            top = rect.bottom - dropdownHeight; 
                          }

                          setDropdownPosition({ top, left });
                          onToggleMenu(task.id);
                        }}
                        className="text-gray-600 hover:text-gray-900 p-1"
                      >
                        <Image
                          src="/Menu Dots Square 2.svg"
                          alt="options"
                          width={24}
                          height={24}
                          priority
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      {openMenuId && dropdownPosition && createPortal(
        <div
          style={{
            position: 'fixed',
            top: dropdownPosition.top,
            left: dropdownPosition.left,
            zIndex: 1000,
          }}
          className="w-40 bg-white border border-gray-200 rounded-md shadow-lg"
        >
          <button
            onClick={() => {
              const task = tasks.find(t => t.id === openMenuId);
              if (task) onEditTask(task);
              setDropdownPosition(null);
            }}
            className="block w-full text-left px-6 py-3 text-sm text-gray-700 hover:bg-gray-100"
          >
            Edit
          </button>
          <button
            onClick={() => {
              onDeleteTask(openMenuId);
              setDropdownPosition(null);
            }}
            className="block w-full text-left px-6 py-3 text-sm text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>,
        document.body
      )}
    </div>
  );
}