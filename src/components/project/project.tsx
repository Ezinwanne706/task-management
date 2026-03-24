'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation'; // Added for routing
import { ChevronDown, ListFilter } from 'lucide-react';
import ProjectDashboard from './project/ProjectDashboard';

import { useProjects } from '@/context/ProjectContext';
import { useUser } from '@/context/UserContext';

export default function Project() {
  const { projects } = useProjects();
  const { currentUser, isLoading } = useUser();
  const searchParams = useSearchParams(); // Hook to read URL params
  const router = useRouter(); // Hook to navigate

  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const [hasProjects, setHasProjects] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const statusRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  // Handle automatic routing when "New Project" is clicked in Sidebar
  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'create') {
      router.push('/dashboard/project/create-project');
    }
  }, [searchParams, router]);

  // Check if there are any projects
  useEffect(() => {
    setHasProjects(projects.length > 0);
  }, [projects]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Show loading state
  if (isLoading) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Loading...</p>
        </div>
      </div>
    );
  }

  // If there are projects, show the dashboard
  if (hasProjects && currentUser) {
    return <ProjectDashboard activeTab={activeTab} setActiveTab={setActiveTab} />;
  }

  return (
    <div className='min-h-screen bg-gray-50 py-6 sm:px-6 md:px-8 lg:px-10'>
      <div className='mx-auto max-w-7xl'>
        {/* HEADER */}
        <div className='flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'>
          {/* LEFT SECTION */}
          <div className='flex-1'>
            <div className='mb-2 flex items-center gap-2 sm:gap-3'>
              <div className='relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10'>
                <Image
                  src='/project.svg'
                  alt='Project icon'
                  fill
                  className='object-contain'
                  priority
                  sizes='(max-width: 640px) 32px, (max-width: 768px) 36px, 40px'
                />
              </div>
              <h1 className='text-xl font-bold text-gray-800 sm:text-2xl md:text-3xl'>
                Projects
              </h1>
            </div>
            <p className='text-sm text-gray-500 sm:text-base'>
              You're viewing projects across all departments
            </p>
          </div>

          {/* RIGHT SECTION - Filters and Create Button */}
          <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center'>
            {/* Status Filter */}
            <div
              ref={statusRef}
              className='relative w-full sm:w-auto'
            >
              <button
                onClick={() => setStatusOpen((prev) => !prev)}
                className='flex w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'
              >
                <span className='flex items-center gap-2'>
                  <ListFilter className='h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5' />
                  <span className='whitespace-nowrap'>Status</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform sm:h-4 sm:w-4 md:h-5 md:w-5 ${
                    statusOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {statusOpen && (
                <div className='absolute left-0 z-20 mt-2 w-full min-w-[180px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg sm:left-auto sm:right-0 sm:w-48 md:w-52'>
                  {['Active', 'Pending', 'Completed'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusOpen(false)}
                      className='w-full px-4 py-3 text-left text-sm hover:bg-gray-50 sm:py-2.5 sm:text-sm md:py-3 md:text-base'
                    >
                      {status}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Role Filter */}
            <div
              ref={roleRef}
              className='relative w-full sm:w-auto'
            >
              <button
                onClick={() => setRoleOpen((prev) => !prev)}
                className='flex w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'
              >
                <span className='flex items-center gap-2'>
                  <ListFilter className='h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5' />
                  <span className='whitespace-nowrap'>Role</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform sm:h-4 sm:w-4 md:h-5 md:w-5 ${
                    roleOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {roleOpen && (
                <div className='absolute left-0 z-20 mt-2 w-full min-w-[180px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg sm:left-auto sm:right-0 sm:w-48 md:w-52'>
                  {['Admin', 'Member', 'Viewer'].map((role) => (
                    <button
                      key={role}
                      onClick={() => setRoleOpen(false)}
                      className='w-full px-4 py-3 text-left text-sm hover:bg-gray-50 sm:py-2.5 sm:text-sm md:py-3 md:text-base'
                    >
                      {role}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Create Project link */}
            <div id='create-project'>
            <Link href='/dashboard/project/create-project'>
              <button className='flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 sm:w-auto sm:px-5 sm:py-2.5 md:px-6 md:py-3 md:text-base'>
                + Create Project
              </button>
            </Link></div>
          </div>
        </div>

        {/* Tabs - All Projects / My Projects */}
        <div className='mt-8 flex items-center gap-6 border-b border-gray-200'>
         <div id='all-projects'> 
          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 text-sm font-semibold transition-all relative ${
              activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            All Projects
            {activeTab === 'all' && (
              <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />
            )}
          </button>
          </div>
          <div id='my-projects'>
          <button
            onClick={() => setActiveTab('my')}
            className={`pb-3 text-sm font-semibold transition-all relative ${
              activeTab === 'my' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            My Projects
            {activeTab === 'my' && (
              <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />
            )}
          </button>
          </div>
        </div>

        {/* Empty State */}
        <div className='mt-16 flex min-h-[50vh] flex-col items-center justify-center text-center sm:mt-20 md:mt-24 lg:min-h-[60vh]'>
          <div className='relative mb-6 h-[120px] w-[150px] sm:h-[140px] sm:w-[180px] md:h-[160px] md:w-[200px] lg:h-[180px] lg:w-[220px]'>
            <Image
              src='/Emptyproject.svg'
              alt='No projects'
              fill
              className='object-contain opacity-90'
              priority
            />
          </div>

          {/* Heading */}
          <h2 className='text-base font-semibold text-gray-900 sm:text-lg md:text-xl'>
            There is no ongoing project yet
          </h2>

          {/* Paragraph */}
          <p className='mt-2 max-w-sm text-sm font-normal text-gray-500 sm:max-w-md sm:text-sm md:max-w-lg md:mt-3 md:text-base'>
            Projects will be shown here once created
          </p>
          
        </div>
      </div>
    </div>
  );
}