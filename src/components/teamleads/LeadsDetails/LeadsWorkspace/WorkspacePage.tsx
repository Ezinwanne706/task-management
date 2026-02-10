'use client';

import React from 'react';
import { ChevronDown, ChevronRight, Calendar, AlarmClock } from 'lucide-react';
import { mockLeads } from '../../MockData';  
import WorkspaceProgressBar from './WorkspaceProgressBar';
import WorkspaceTable from './WorkspaceTable';

interface Project {
  id: number;
  name: string;
  description: string; 
  people: string[];
  tasks: Task[];
  progress: number;
  startDate: string;
  deadline: string;
  priority: 'Low' | 'Mid' | 'High';  
}

interface Task {
  id: number;
  task: string;
  status: 'To-do' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Mid' | 'High';
  deadline: string;
  type: 'Personal' | 'Project';
}

interface WorkspacePageProps {
  project: Project;
  expanded: boolean;
  onToggle: () => void;
}

const WorkspacePage: React.FC<WorkspacePageProps> = ({ project, expanded, onToggle }) => {
  const totalTasks = project.tasks.length;
  const completedTasks = project.tasks.filter(t => t.status === 'Completed').length;
  const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const teamLeads = project.people
    .map(name => {
      const foundLead = mockLeads.find(l => l.name === name);
      return foundLead ? { name: foundLead.name, department: foundLead.department, image: foundLead.image } : null;
    })
    .filter(Boolean) as { name: string; department: string; image: string }[];

  const formatFullDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const day = date.getDate().toString().padStart(2, '0');
    const month = date.toLocaleString('default', { month: 'long' });
    const year = date.getFullYear();
    return `${day}, ${month} ${year}`;
  };

  const getPriorityFlag = (priority: string) => {
    const flagSrc = {
      High: '/Flag-5.svg', 
      Mid: '/Flag-4.svg', 
      Low: '/Flag-3.svg', 
    }[priority];
    return flagSrc ? <img src={flagSrc} alt={`${priority} priority flag`} className="inline w-4 h-4" /> : null;
  };

  const getPriorityBadge = (priority: string) => {
    const classes = {
      High: 'text-red-600 bg-red-100 border border-red-500',
      Mid: 'text-purple-600 bg-purple-100 border border-purple-500',
      Low: 'text-gray-600 bg-gray-100 border border-gray-500',
    }[priority] || 'text-gray-600 bg-gray-100 border border-gray-500';

    return (
      <span className={`px-2 py-1 rounded-full text-sm font-medium flex items-center whitespace-nowrap ${classes}`}>
        {getPriorityFlag(priority)}
        <span className="ml-1">{priority} Priority</span>
      </span>
    );
  };

  return (
    <div className="mb-6 rounded-lg bg-white border border-gray-200 overflow-hidden">
      {/* CLICKABLE HEADER: 
          Restored exactly to your initial layout structure.
          The onClick is now only on this header section.
      */}
      <div 
        className="flex flex-wrap md:flex-nowrap items-center px-3 py-1 bg-gray-200 cursor-pointer text-gray-700 hover:bg-gray-300/50 transition-colors"
        onClick={onToggle}
      >
        {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />} 
        <img src="/Rectangle 1896-2.svg" className="w-24 h-8" alt="Rectangle" />
        
        <div className="flex flex-col p-2 rounded flex-1 min-w-[200px]">  
          <div className="flex flex-wrap items-center justify-between gap-2">  
            <div className="flex items-center">
              <img src="/Icon.svg" className="w-6 h-6" alt="Icon" /> 
              <span className="text-lg font-semibold ml-1">{project.name}</span>
            </div>
            <div className="order-last md:order-none">
              {getPriorityBadge(project.priority)}  
            </div>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2 md:line-clamp-none">
            {project.description}
          </p>
        </div>
      </div>

      {/* EXPANDED CONTENT: 
          Kept separate so interactions here don't trigger the toggle.
      */}
      {expanded && (
        <div className="p-4 bg-white">
          <div className="mb-4">
            <p className="font-bold text-xl">Team Leads</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
              {teamLeads.map((person, idx) => (
                <div key={idx} className="border border-gray-200 rounded p-2 bg-white flex flex-row items-center min-w-0"> 
                  <img src={person.image} alt={person.name} className="w-12 h-12 rounded-full mr-2 flex-shrink-0" /> 
                  <div className="flex flex-col min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{person.name}</p>
                    <p className="text-xs text-gray-600 truncate">{person.department}</p> 
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-4 border border-gray-200 rounded-lg p-4 bg-white">
            <WorkspaceProgressBar
              progress={taskProgress}
              label="Personal Progress"
              completed={completedTasks}
              total={totalTasks}
              isPersonal={true}  
            />
            <h4 className="font-bold text-xl mb-2 mt-4">Tasks</h4>
            <WorkspaceTable tasks={project.tasks} />
          </div>

          <div className="mt-6">
            <WorkspaceProgressBar
              progress={project.progress}
              label="Overall Project Progress"
              completed={completedTasks} 
              total={totalTasks}
              additionalText={`${completedTasks} of ${totalTasks} tasks completed by all collaborators`}
              showPercentageAbove={true}  
            />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center pt-4 gap-3">
            <p className="text-sm"><Calendar className="w-4 h-4 inline mr-1" /> Start Date- {formatFullDate(project.startDate)}</p>
            <p className="text-sm"><AlarmClock className="w-4 h-4 inline mr-1" /> Deadline- {formatFullDate(project.deadline)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspacePage;