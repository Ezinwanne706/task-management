'use client';

import { ChevronDown, ListFilter, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import ProjectCard from './projectCard';
import Link from 'next/link';
import Image from 'next/image';
import { useProjects } from '@/context/ProjectContext';
import { useRouter } from 'next/navigation';
import { useNextStep } from 'nextstepjs';
import { useEffect, useMemo, useState } from 'react';

interface ProjectDashboardProps {
  activeTab: 'all' | 'my';
  setActiveTab: (tab: 'all' | 'my') => void;
}

export default function ProjectDashboard({ activeTab, setActiveTab }: ProjectDashboardProps) {
  const { projects } = useProjects();
  const router = useRouter();
  const { currentStep, currentTour } = useNextStep();
  
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string } | null>(null);

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 10;

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser({
          id: user.id || user.userId || '', 
          email: user.email || ''
        });
      } catch (e) {
        console.error("Failed to parse user from storage", e);
      }
    }
  }, []);

  // Reset to page 1 whenever the tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

  const filteredProjects = useMemo(() => {
    const validProjects = projects.filter(p => !!p);
    if (activeTab === 'all') return validProjects;
    
    return validProjects.filter(project => {
      if (!currentUser) return false;
      const hasIdMatch = project.teamLeads?.includes(currentUser.id);
      const hasEmailMatch = project.teamLeads?.includes(currentUser.email);
      return hasIdMatch || hasEmailMatch;
    });
  }, [projects, activeTab, currentUser]);

  // --- Pagination Logic ---
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (currentTour === 'projectTour' && currentStep === 3 && projects.length > 0) {
      const firstProjectSlug = projects[0].slug;
      if (firstProjectSlug) {
        router.push(`/dashboard/projects/${firstProjectSlug}`);
      }
    }
  }, [currentStep, currentTour, projects, router]);

  return (
    <div className='min-h-screen bg-[#F9FAFB] p-5 flex flex-col'>
      {/* HEADER */}
      <div className='mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6'>
        <div id='projects'>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 bg-blue-600 rounded-lg'>
              <Users size={20} className='text-white' />
            </div>
            <h1 className='text-2xl font-black text-gray-900'>Projects</h1>
          </div>
          <p className='text-sm font-medium text-gray-500'>
            {activeTab === 'all' 
              ? "Viewing projects across all departments" 
              : `Viewing projects assigned to ${currentUser?.email || 'you'}`}
          </p>
        </div>

        <div className='flex gap-3'>
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
            <ListFilter size={18} className='text-gray-400' /> Status <ChevronDown size={16} />
          </button>
          <div id='create-project'>
            <Link href='/dashboard/project/create-project'>
              <button className='bg-black text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors'>
                + Create Project
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className='mb-6 flex items-center gap-6 border-b border-gray-200'>
        <div id='all-projects'>
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 text-sm font-semibold transition-all relative ${
              activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            All Projects ({projects.length})
            {activeTab === 'all' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
          </button>
        </div>
        <div id='my-projects'>
          <button
            onClick={() => setActiveTab('my')}
            className={`pb-3 text-sm font-semibold transition-all relative ${
              activeTab === 'my' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Projects ({filteredProjects.length})
            {activeTab === 'my' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
          </button>
        </div>
      </div>

      {/* GRID SECTION */}
      <div className="flex-1">
        {currentProjects.length > 0 ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
            {currentProjects.map((project, idx) => {
              const safeProject = {
                ...project,
                slug: project.slug === 'project' 
                  ? `project-${project.id?.slice(-4)}` 
                  : (project.slug || project.id)
              };

              return (
                <ProjectCard 
                  key={project.id || idx} 
                  project={safeProject} 
                />
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className='mt-16 flex flex-col items-center justify-center text-center'>
            <div className='relative mb-6 h-[120px] w-[150px]'>
              <Image src='/Emptyproject.svg' alt='No projects' fill className='object-contain opacity-90' />
            </div>
            <h2 className='text-base font-semibold text-gray-900'>
              {activeTab === 'all' ? 'No projects found' : 'You have no projects yet'}
            </h2>
            <Link href='/dashboard/project/create-project' className='mt-6'>
              <button className='bg-black text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition-all'>
                + Create Your First Project
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* PAGINATION CONTROLS - Integrated into current UI style */}
      {totalPages > 1 && (
        <div className="mt-10 mb-6 flex items-center justify-between border-t border-gray-100 pt-6">
          <p className="text-sm text-gray-500 font-medium">
            Page <span className="font-bold text-gray-900">{currentPage}</span> of <span className="font-bold text-gray-900">{totalPages}</span>
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 border border-gray-200 rounded-lg hover:bg-white transition-colors disabled:opacity-30"
            >
              <ChevronLeft size={20} className="text-gray-600" />
            </button>
            
            <div className="flex items-center gap-1">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => handlePageChange(i + 1)}
                  className={`w-9 h-9 rounded-lg text-xs font-bold transition-all ${
                    currentPage === i + 1 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-200 rounded-lg hover:bg-white transition-colors disabled:opacity-30"
            >
              <ChevronRight size={20} className="text-gray-600" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}