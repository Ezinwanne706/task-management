import React from 'react';
import Image from 'next/image';
import Link from 'next/link';


interface SidebarProps {
  tasksCreated: number; overdueTasks: number; completedTasks: number;
  progressPercentage: number; 
}

export default function Sidebar({ tasksCreated, overdueTasks, completedTasks, progressPercentage}: SidebarProps) {
  return (
    <aside className="h-full bg-gray-50 p-8 lg:border-l border-gray-100">
      <h2 className="text-xl font-bold mb-10 text-gray-900">Progress Summary</h2>
      
      <div className="space-y-8">
        <div className="space-y-5">
          <StatRow icon="/Document Text.svg" label="Tasks Created" value={tasksCreated} color="text-gray-900" />
          <StatRow icon="/Check Square.svg" label="Tasks Completed" value={completedTasks} color="text-blue-600" />
          <StatRow icon="/Alarm.svg" label="Task Overdue" value={overdueTasks} color="text-red-500" />
        </div>

        <div className="pt-6 border-t border-gray-50">
          <div className="flex justify-between items-end mb-3">
            <span className="text-sm font-bold text-gray-900">Overall Progress</span>
            <span className="text-sm font-extrabold text-blue-600">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5">
            <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-700" style={{ width: `${progressPercentage}%` }} />
          </div>
        </div>
        <div id='analytics'>
          <Link href="/dashboard/reports" className="block w-full">
            <button className="w-full flex items-center justify-between bg-gray-200 p-4 rounded-2xl transition-all group font-bold text-sm">
                View Detailed Analytics
                <Image 
                src="/Vector-2.svg" 
                alt="go" 
                width={14} 
                height={14} 
                className="group-hover:translate-x-1 transition-transform" 
                />
            </button>
          </Link>
          </div>
      </div>
    </aside>
  );
}

function StatRow({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  return (
    <div className="flex items-center justify-between group cursor-default">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-blue-50 transition-colors">
          <Image src={icon} alt="stat" width={18} height={18} />
        </div>
        <span className="text-sm font-bold text-gray-500">{label}</span>
      </div>
      <span className={`text-lg font-black ${color}`}>{value}</span>
    </div>
  );
}