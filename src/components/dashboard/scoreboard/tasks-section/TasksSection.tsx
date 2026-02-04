
// 'use client';

import { useState } from 'react';
import { MoreVertical, Clock } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  priority: 'High' | 'Mid' | 'Low';
  status: 'To-do' | 'In Progress' | 'Completed';
  dueDate: string;
  category?: string;
}

interface TasksSectionProps {
  variant?: 'empty' | 'populated';
  onCreateTask?: () => void;
}

const populatedTasks: Task[] = [
  {
    id: 1,
    title: 'Review Q4 Performance Reports',
    priority: 'High',
    status: 'To-do',
    dueDate: '10/08/2024',
    category: 'This week',
  },
  {
    id: 2,
    title: 'Team Leads Sync Meeting Prep',
    priority: 'Mid',
    status: 'To-do',
    dueDate: '10/08/2024',
    category: 'This week',
  },
  {
    id: 3,
    title: 'Budget Planning for 2026',
    priority: 'High',
    status: 'In Progress',
    dueDate: '10/08/2024',
    category: 'This week',
  },
  {
    id: 4,
    title: 'Code Review: Feature Branch',
    priority: 'Mid',
    status: 'Completed',
    dueDate: 'Today',
    category: 'Today',
  },
  {
    id: 5,
    title: 'Update Team Documentation',
    priority: 'Low',
    status: 'Completed',
    dueDate: 'Tomorrow',
    category: 'Tomorrow',
  },
];

const priorityColors = {
  High: 'bg-red-100 text-red-700',
  Mid: 'bg-yellow-100 text-yellow-700',
  Low: 'bg-blue-100 text-blue-700',
};

const statusColors = {
  'To-do': 'bg-gray-100 text-gray-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  Completed: 'bg-green-100 text-green-700',
};

export default function TasksSection({
  variant = 'populated',
  onCreateTask = () => {},
}: TasksSectionProps) {
  const [tasks, setTasks] = useState<Task[]>(populatedTasks);

  const handleCreateTask = () => {
    onCreateTask();
  };

  // Empty state
  if (variant === 'empty') {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-8 h-full">
        <div className="h-full flex flex-col">
          {/* Title - My Tasks */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">My Tasks</h2>
          </div>
          
          {/* Empty state content - centered */}
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
            {/* Message section */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                You don't have any tasks yet
              </h3>
              <p className="text-gray-600">
                Your tasks will appear here once you create them 
              </p>
            </div>
            
            {/* Create Task Button */}
            <button
              onClick={handleCreateTask}
              className="px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium text-lg inline-flex items-center gap-3"
            >
              <svg 
                className="w-6 h-6" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth="2" 
                  d="M12 4v16m8-8H4" 
                />
              </svg>
              Create New Task
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Populated state
  return (
    <div className="bg-white rounded-2xl border border-gray-200 h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">My Tasks</h2>
      </div>

      {/* Task List */}
      <div className="divide-y divide-gray-100">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start gap-3">
              {/* Checkbox */}
              <div className={`flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center mt-0.5 ${
                task.status === 'Completed'
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-gray-300'
              }`}>
                {task.status === 'Completed' && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>

              {/* Task Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1.5">
                  <h3
                    className={`text-base font-medium ${
                      task.status === 'Completed'
                        ? 'text-gray-400 line-through'
                        : 'text-gray-900'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${priorityColors[task.priority]} font-medium`}
                  >
                    [ {task.priority} ]
                  </span>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-500">
                  {task.category && (
                    <span className={`px-3 py-1 rounded-full ${statusColors[task.status]} text-xs font-medium`}>
                      {task.category}
                    </span>
                  )}

                  {task.dueDate && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      {task.dueDate}
                    </span>
                  )}

                  <span className={`px-3 py-1 rounded-full ${statusColors[task.status]} text-xs font-medium`}>
                    {task.status}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <button className="p-1.5 hover:bg-gray-100 rounded-lg">
                <MoreVertical className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200">
        <button 
          onClick={handleCreateTask}
          className="w-full py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add New Task
        </button>
      </div>
    </div>
  );
}