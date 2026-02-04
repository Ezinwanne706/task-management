import React from 'react';
import Image from 'next/image';

interface SidebarProps {
  tasksCreated: number;
  overdueTasks: number;
  completedTasks: number;
  progressPercentage: number;
  onViewAnalytics: () => void;
}

export default function Sidebar({
  tasksCreated,
  overdueTasks,
  completedTasks,
  progressPercentage,
  onViewAnalytics,
}: SidebarProps) {
  return (
    <aside className="min-h-full bg-white p-6 rounded-lg shadow-sm border border-gray-200 z-10">
      <h2 className="text-xl font-bold mb-6 text-gray-900">Progress Summmary</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <p className="font-medium flex items-center gap-2 whitespace-nowrap">
            <Image
              src="/Document Text.svg"
              alt="document"
              width={12}
              height={12}
              priority
            />
            Tasks Created:
            </p>
          <p className="text-green-600 font-semibold pl-8">{tasksCreated}</p> 
          <p className="font-medium flex items-center gap-2 whitespace-nowrap">
             <Image
              src="/Check Square.svg"
              alt="document"
              width={12}
              height={12}
              priority
            />
            Tasks Completed:</p>
          <p className="text-blue-600 font-semibold pl-8">{completedTasks}</p> 
          <p className="font-medium flex items-center gap-2 whitespace-nowrap">
             <Image
              src="/Alarm.svg"
              alt="document"
              width={12}
              height={12}
              priority
            />
            Tasks Overdue:</p>
          <p className="text-red-600 font-semibold pl-8">{overdueTasks}</p> 
        </div>
        <div className="mt-6">
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-600 mt-2 text-center">
            {progressPercentage}% Complete
          </p>
        </div>
        <div className="mt-6">
          <button
            onClick={onViewAnalytics}
            className="w-full bg-gray-100 text-black px-4 py-2 rounded-lg transition-colors border-stone-400 flex items-center justify-between"
          >
            View Detailed Analytics
            <Image
              src="/Vector-2.svg"
              alt="options"
              width={24}
              height={24}
              priority
            />
          </button>
        </div>
      </div>
    </aside>
  );
}