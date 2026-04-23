'use client';

import { ChevronDown, ListFilter, Users, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import ProjectCard from './projectCard';
import Link from 'next/link';
import Image from 'next/image';
import { useProjects } from '@/context/ProjectContext';
import { useRouter } from 'next/navigation';
import { useNextStep } from 'nextstepjs';
import { useEffect, useMemo, useState } from 'react';
import { useUser } from '@/context/UserContext'; 

interface ProjectDashboardProps {
  activeTab: 'all' | 'my';
  setActiveTab: (tab: 'all' | 'my') => void;
}

export default function ProjectDashboard({ activeTab, setActiveTab }: ProjectDashboardProps) {
  const { projects, isLoading } = useProjects();
  const { realUser } = useUser(); 
  const router = useRouter();
  
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string } | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 10;

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser({ id: user.id || user.userId || '', email: user.email || '' });
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => { setCurrentPage(1); }, [activeTab, priorityFilter]);

  const filteredProjects = useMemo(() => {
    let result = Array.isArray(projects) ? projects : [];

    // --- ORGANIZATION FILTER ---
    if (realUser?.organizationId) {
      result = result.filter(p => p.organizationId === realUser.organizationId);
    }

    if (activeTab === 'my' && currentUser) {
      result = result.filter(p => 
        p.teamLeads?.includes(currentUser.id) || p.teamLeads?.includes(currentUser.email)
      );
    }

    if (priorityFilter !== 'All') {
      result = result.filter(p => 
        p.projectPriority?.toString().toUpperCase() === priorityFilter.toUpperCase()
      );
    }
    
    return result;
  }, [projects, activeTab, currentUser, priorityFilter, realUser?.organizationId]);

  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const currentProjects = filteredProjects.slice(
    (currentPage - 1) * projectsPerPage, 
    currentPage * projectsPerPage
  );

  return (
    <div className='min-h-screen bg-[#F9FAFB] p-5 flex flex-col'>
      <div className='mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6'>
        <div>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 bg-blue-600 rounded-lg'><Users size={20} className='text-white' /></div>
            <h1 className='text-2xl font-black text-gray-900'>Projects</h1>
          </div>
          <p className='text-sm font-medium text-gray-500'>
            {isLoading ? "Syncing with database..." : `Found ${filteredProjects.length} projects`}
          </p>
        </div>

        <div className='flex gap-3 relative'>
          <div className='relative'>
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50'
            >
              <ListFilter size={18} /> 
              {priorityFilter === 'All' ? 'Status' : priorityFilter} 
              <ChevronDown size={16} />
            </button>

            {isFilterOpen && (
              <div className='absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl z-[100]'>
                {['All', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                  <button
                    key={p}
                    onClick={() => { setPriorityFilter(p); setIsFilterOpen(false); }}
                    className='w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-blue-50 transition-colors'
                  >
                    {p} {priorityFilter === p && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <Link href='/dashboard/project/create-project'>
            <button className='bg-black text-white px-4 py-2.5 rounded-lg text-sm font-medium'>+ Create Project</button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className='mb-6 flex gap-6 '>
        <button onClick={() => setActiveTab('all')} className={`pb-3 text-sm font-semibold relative ${activeTab === 'all' ? 'text-blue-600' : 'text-gray-500'}`}>
          All Projects ({filteredProjects.length})
          {activeTab === 'all' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
        </button>
        {/* <button onClick={() => setActiveTab('my')} className={`pb-3 text-sm font-semibold relative ${activeTab === 'my' ? 'text-blue-600' : 'text-gray-500'}`}>
          My Projects ({filteredProjects.length})
          {activeTab === 'my' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
        </button> */}
      </div>

      {/* Grid */}
      <div className="flex-1">
        {currentProjects.length > 0 ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
            {currentProjects.map((p, idx) => (
              <ProjectCard key={p.id || idx} project={p} />
            ))}
          </div>
        ) : (
          <div className='mt-16 text-center'>
            <Image src='/Emptyproject.svg' alt='No projects' width={150} height={120} className='mx-auto opacity-50' />
            <h2 className='mt-4 font-semibold text-gray-900'>No projects match your filters</h2>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between pt-6">
          <p className="text-sm text-gray-500">Page {currentPage} of {totalPages}</p>
          <div className="flex gap-2">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => prev - 1)} className="p-2 border rounded-lg disabled:opacity-30"><ChevronLeft /></button>
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(prev => prev + 1)} className="p-2 border rounded-lg disabled:opacity-30"><ChevronRight /></button>
          </div>
        </div>
      )}
    </div>
  );
}