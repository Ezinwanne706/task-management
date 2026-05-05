'use client';

import { ChevronDown, ListFilter, Users, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import ProjectCard from './projectCard';
import Link from 'next/link';
import Image from 'next/image';
import { useProjects } from '@/context/ProjectContext';
import { useEffect, useMemo, useState } from 'react';
import { useUser } from '@/context/UserContext'; 

interface ProjectDashboardProps {
  activeTab: 'all' | 'my';
  setActiveTab: (tab: 'all' | 'my') => void;
}

export default function ProjectDashboard({ activeTab, setActiveTab }: ProjectDashboardProps) {
  const { projects, isLoading } = useProjects();
  const { realUser } = useUser(); 
  
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 8; 

  useEffect(() => { setCurrentPage(1); }, [activeTab, priorityFilter]);

  // 1. GET ALL PROJECTS WITHIN THE ORGANISATION
  const orgProjects = useMemo(() => {
    const allProjects = Array.isArray(projects) ? projects : [];
    if (!realUser?.organizationId) return allProjects;
    
    return allProjects.filter(p => String(p.organizationId) === String(realUser.organizationId));
  }, [projects, realUser?.organizationId]);

  // 2. APPLY SUB-FILTERS (MY PROJECTS & PRIORITY)
  const filteredProjects = useMemo(() => {
    let result = [...orgProjects];

    // "MY PROJECTS" FILTER (Created By Me)
    if (activeTab === 'my' && realUser?.userId) {
      result = result.filter(p => String(p.createdBy) === String(realUser.userId));
    }

    // PRIORITY FILTER
    if (priorityFilter !== 'All') {
      result = result.filter(p => 
        p.projectPriority?.toString().toUpperCase() === priorityFilter.toUpperCase()
      );
    }
    
    return result;
  }, [orgProjects, activeTab, realUser?.userId, priorityFilter]);

  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const currentProjects = filteredProjects.slice(
    (currentPage - 1) * projectsPerPage, 
    currentPage * projectsPerPage
  );

  return (
    <div className='min-h-screen bg-[#F9FAFB] p-5 flex flex-col'>
      {/* Header Section */}
      <div className='mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6'>
        <div>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 bg-blue-600 rounded-lg'><Users size={20} className='text-white' /></div>
            <h1 className='text-2xl font-black text-gray-900'>Projects</h1>
          </div>
          <p className='text-sm font-medium text-gray-500'>
            {isLoading ? "Syncing..." : `Showing ${filteredProjects.length} ${activeTab === 'my' ? 'of your' : ''} projects`}
          </p>
        </div>

        <div className='flex gap-3 relative'>
          <div className='relative'>
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50'
            >
              <ListFilter size={18} /> 
              {priorityFilter === 'All' ? 'Priority' : priorityFilter} 
              <ChevronDown size={16} />
            </button>

            {isFilterOpen && (
              <div className='absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl z-[100] border border-gray-100'>
                {['All', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                  <button
                    key={p}
                    onClick={() => { setPriorityFilter(p); setIsFilterOpen(false); }}
                    className='w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-blue-50 transition-colors font-medium'
                  >
                    {p} {priorityFilter === p && <Check size={14} className="text-blue-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link href='/dashboard/project/create-project'>
            <button className='bg-black text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all'>
              + Create Project
            </button>
          </Link>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className='mb-6 flex gap-6 border-b border-gray-200'>
        <button onClick={() => setActiveTab('all')} className={`pb-3 text-sm font-bold relative transition-colors ${activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          All Projects ({orgProjects.length})
          {activeTab === 'all' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
        </button>
        <button onClick={() => setActiveTab('my')} className={`pb-3 text-sm font-bold relative transition-colors ${activeTab === 'my' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
          My Projects ({orgProjects.filter(p => String(p.createdBy) === String(realUser?.userId)).length})
          {activeTab === 'my' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
        </button>
      </div>

      {/* Grid / Empty State */}
      <div className="flex-1">
        {currentProjects.length > 0 ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
            {currentProjects.map((p, idx) => (
              <ProjectCard key={p.id || idx} project={p} />
            ))}
          </div>
        ) : (
          <div className='mt-16 flex flex-col items-center justify-center text-center'>
            <div className='relative mb-6 h-32 w-48'>
              <Image src='/Emptyproject.svg' alt='No projects' fill className='object-contain opacity-90' />
            </div>
            <h2 className='text-lg font-bold text-gray-900'>
              {activeTab === 'my' ? "You haven't created any projects yet" : "There are no ongoing projects yet"}
            </h2>
            <p className='mt-2 max-w-sm text-sm text-gray-500 font-medium'>
              {activeTab === 'my' 
                ? "Projects you initiate will appear here for easy management." 
                : "Projects will be shown here once created by you or your team."}
            </p>
            <Link href='/dashboard/project/create-project' className='mt-8'>
              <button className='bg-black text-white px-8 py-3 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-lg active:scale-95'>
                + Create Your First Project
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between border-t border-gray-100 pt-6">
          <p className="text-sm font-medium text-gray-500">
            Page <span className="text-black font-bold">{currentPage}</span> of {totalPages}
          </p>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1} 
              onClick={() => setCurrentPage(prev => prev - 1)} 
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-30 hover:bg-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              disabled={currentPage === totalPages} 
              onClick={() => setCurrentPage(prev => prev + 1)} 
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-30 hover:bg-white transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}