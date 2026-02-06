'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Lead } from '../../MockData';  
import { ChevronDown, Calendar } from 'lucide-react';
import WorkspacePage from './WorkspacePage';

type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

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

interface LeadsWorkspaceProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;  
}

const LeadsWorkspace: React.FC<LeadsWorkspaceProps> = ({ lead, onClose, setCurrentView }) => {
  
  const allProjects = lead.projects;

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

  const getFilteredProjects = (projects: Project[], filterType: 'all' | 'week' | 'month' | 'year') => {
    if (filterType === 'all') return projects;
    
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
    
    return projects.filter(project => {
      const projectDate = new Date(project.deadline);
      return projectDate >= startDate && projectDate <= endDate;
    });
  };

  const filteredProjects = getFilteredProjects(allProjects, filter);

  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const toggleExpanded = (projectId: number) => {
    setExpanded(prev => ({ ...prev, [projectId]: !prev[projectId] }));
  };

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
        <h2 className="text-2xl font-bold">Workspaces Overview</h2>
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
      {filteredProjects.map((project) => (
        <WorkspacePage
          key={project.id}
          project={project}
          expanded={expanded[project.id] || false}
          onToggle={() => toggleExpanded(project.id)}
        />
      ))}
    </div>
  );
};

export default LeadsWorkspace;