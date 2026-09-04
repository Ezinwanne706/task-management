'use client';

import { ChevronDown, ListFilter, Users, ChevronLeft, ChevronRight, Check, Search, Loader2 } from 'lucide-react';
import ProjectCard from './projectCard';
import Link from 'next/link';
import Image from 'next/image';
import { useProjects } from '@/context/ProjectContext';
import { useEffect, useMemo, useState } from 'react';
import { useUser } from '@/context/UserContext'; 
import { getUsersAction } from '@/actions/users/getAllUsers';
import { StatusBadge } from '@/components/common/StatusBadge';

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     
    .replace(/[^\w-]+/g, '')  
    .replace(/--+/g, '-');    
};

interface ProjectDashboardProps {
  activeTab: 'all' | 'my';
  setActiveTab: (tab: 'all' | 'my') => void;
}

export default function ProjectDashboard({ activeTab, setActiveTab }: ProjectDashboardProps) {
  const { projects, isLoading: isProjectsLoading } = useProjects();
  const { realUser } = useUser(); 
  
  const [userDirectory, setUserDirectory] = useState<Record<string, string>>({});
  const [isUsersLoading, setIsUsersLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 8; 

  const isLoading = isProjectsLoading || isUsersLoading;

  useEffect(() => { 
    setCurrentPage(1); 
  }, [activeTab, priorityFilter, searchTerm]);

  // Fetch the user list context dynamically to resolve name displays inside ProjectCard mapping
  useEffect(() => {
    async function loadUserDirectory() {
      setIsUsersLoading(true);
      try {
        const usersResponse = await getUsersAction({ pageSize: 100 });
        if (usersResponse?.success && Array.isArray(usersResponse.data)) {
          const directory: Record<string, string> = {};
          usersResponse.data.forEach((u: any) => {
            if (u?.id) {
              directory[u.id] = `${u.firstName || ''} ${u.lastName || ''}`.trim();
            }
          });
          setUserDirectory(directory);
        }
      } catch (err) {
        console.error("Failed to build workspace user directory directory map:", err);
      } finally {
        setIsUsersLoading(false);
      }
    }
    loadUserDirectory();
  }, []);

  // 1. GET ALL PROJECTS WITHIN THE ORGANISATION
  const orgProjects = useMemo(() => {
    const allProjects = Array.isArray(projects) ? projects : [];
    if (!realUser?.organizationId) return allProjects;
    
    return allProjects.filter(p => String(p.organizationId) === String(realUser.organizationId));
  }, [projects, realUser?.organizationId]);

  // 2. APPLY SUB-FILTERS (MY PROJECTS, PRIORITY, & TEXT SEARCH) WITH ENRICHMENT MAPPING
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

    // SEARCH TERM TEXT FILTER
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(p => 
        p.title?.toLowerCase().includes(query) || 
        p.description?.toLowerCase().includes(query)
      );
    }
    
    // Structure cleanly without breaking pre-calculated tasks object metadata coming from your Provider
    return result.map((p: any) => {
      const projectTitle = p.title || "Untitled Project";
      
      // Defensively fallback only if context hasn't structuralized tasks yet
      let taskStructure = p.tasks;
      if (Array.isArray(p.tasks)) {
        const total = p.tasks.length;
        const completed = p.tasks.filter((t: any) => 
          ["COMPLETED", "DONE"].includes(t?.taskStatus?.toUpperCase())
        ).length;
        taskStructure = {
          total,
          completed,
          dueSoon: Math.max(0, total - completed)
        };
      }

      return {
        ...p,
        title: projectTitle,
        slug: p.slug || `${slugify(projectTitle)}-${p.id.split('-').pop()?.toLowerCase()}`,
        description: p.description || "",
        deadline: p.deadline || p.dueDate || "",
        progress: taskStructure?.total > 0 ? Math.round((taskStructure.completed / taskStructure.total) * 100) : (p.progress || 0),
        tasks: taskStructure || { total: 0, completed: 0, dueSoon: 0 },
        members: Array.isArray(p.members) ? p.members : []
      };
    });
  }, [orgProjects, activeTab, realUser?.userId, priorityFilter, searchTerm]);

  const totalCount = filteredProjects.length;
  const totalPages = Math.ceil(totalCount / projectsPerPage) || 1;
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
            {isLoading ? "Syncing..." : `Showing ${totalCount} ${activeTab === 'my' ? 'of your' : ''} projects`}
          </p>
        </div>

        <div className='flex flex-col sm:flex-row gap-3 relative w-full md:w-auto items-stretch sm:items-center'>
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-2.5 pl-10 pr-4 text-sm border border-gray-200 rounded-xl bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all font-medium text-gray-700 placeholder:text-gray-400 shadow-sm"
            />
          </div>

          <div className='flex gap-3'>
            <div className='relative'>
              <button 
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 h-full shadow-sm'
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
              <button className='bg-black text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-sm h-full whitespace-nowrap'>
                + Create Project
              </button>
            </Link>
            <Link href='/dashboard/changeRequest/requestForm'>
              <button className='bg-black text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all shadow-sm h-full whitespace-nowrap'>
                + Change Request
              </button>
            </Link>
          </div>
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

      {/* Grid Content / Loader Area */}
      <div className="flex-1">
        {isLoading ? (
          <div className="w-full flex items-center justify-center py-24">
            <Loader2 className="animate-spin text-blue-600" size={36} />
          </div>
        ) : currentProjects.length > 0 ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
            {currentProjects.map((p, idx) => (
              <Link key={p.id || idx} href={`/dashboard/projects/${p.slug}`}>
                <ProjectCard project={p} userDirectory={userDirectory} />
              </Link>
            ))}
          </div>
        ) : (
          <div className='mt-16 flex flex-col items-center justify-center text-center'>
            <div className='relative mb-6 h-32 w-48'>
              <Image src='/Emptyproject.svg' alt='No projects' fill className='object-contain opacity-90' />
            </div>
            <h2 className='text-lg font-bold text-gray-900'>
              {searchTerm.trim() !== '' 
                ? "No matching results found" 
                : activeTab === 'my' 
                ? "You haven't created any projects yet" 
                : "There are no ongoing projects yet"}
            </h2>
            <p className='mt-2 max-w-sm text-sm text-gray-500 font-medium'>
              {searchTerm.trim() !== ''
                ? "Try changing your search terms or priority options."
                : activeTab === 'my' 
                ? "Projects you initiate will show up here." 
                : "Projects across your entire organization will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {!isLoading && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between border-t border-gray-100 pt-6">
          <p className="text-sm font-medium text-gray-500">
            Page <span className="text-black font-bold">{currentPage}</span> of {totalPages}
          </p>
          <div className="flex gap-2">
            <button 
              disabled={currentPage === 1} 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
              className="p-2 border border-gray-200 rounded-lg disabled:opacity-30 hover:bg-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              disabled={currentPage === totalPages} 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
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