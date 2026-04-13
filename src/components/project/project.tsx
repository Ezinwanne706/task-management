'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ChevronDown, ListFilter, Loader2 } from 'lucide-react';
import ProjectDashboard from './project/ProjectDashboard';

import { useProjects } from '@/context/ProjectContext';
import { useUser } from '@/context/UserContext';

function ProjectContent() {
  const { projects, loading: projectsLoading } = useProjects();
  // FIXED: Renaming realUser to currentUser to match your component logic
  const { realUser: currentUser, isLoading: userLoading } = useUser();
  
  const searchParams = useSearchParams(); 
  const router = useRouter(); 

  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const [statusOpen, setStatusOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const statusRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  // Combine loading states
  const isInitialLoading = userLoading || projectsLoading;

  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'create') {
      router.push('/dashboard/project/create-project');
    }
  }, [searchParams, router]);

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

  // Show loading state while fetching user OR projects
  if (isInitialLoading) {
    return (
      <div className='min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4'>
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className='text-sm font-bold text-gray-400 uppercase tracking-widest'>Syncing Workspace...</p>
      </div>
    );
  }

  // If we have projects and a valid user, show the dashboard
  if (projects.length > 0 && currentUser) {
    return <ProjectDashboard activeTab={activeTab} setActiveTab={setActiveTab} />;
  }

  // Fallback to Empty State
  return (
    <div className='min-h-screen bg-gray-50 py-6 sm:px-6 md:px-8 lg:px-10'>
      <div className='mx-auto max-w-7xl'>
        {/* HEADER */}
        <div className='flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'>
          <div className='flex-1'>
            <div className='mb-2 flex items-center gap-2 sm:gap-3'>
              <div className='relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10'>
                <Image src='/project.svg' alt='Project icon' fill className='object-contain' priority sizes='40px' />
              </div>
              <h1 className='text-xl font-bold text-gray-800 sm:text-2xl md:text-3xl'>Projects</h1>
            </div>
            <p className='text-sm text-gray-500 sm:text-base'>You're viewing projects across all departments</p>
          </div>

          <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center'>
            <div ref={statusRef} className='relative w-full sm:w-auto'>
              <button onClick={() => setStatusOpen((prev) => !prev)} className='flex w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50'>
                <span className='flex items-center gap-2'><ListFilter className='h-4 w-4' />Status</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${statusOpen ? 'rotate-180' : ''}`} />
              </button>
              {statusOpen && (
                <div className='absolute right-0 z-20 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg'>
                  {['Active', 'Pending', 'Completed'].map((s) => (
                    <button key={s} onClick={() => setStatusOpen(false)} className='w-full px-4 py-2 text-left text-sm hover:bg-gray-50'>{s}</button>
                  ))}
                </div>
              )}
            </div>

            <div ref={roleRef} className='relative w-full sm:w-auto'>
              <button onClick={() => setRoleOpen((prev) => !prev)} className='flex w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50'>
                <span className='flex items-center gap-2'><ListFilter className='h-4 w-4' />Role</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${roleOpen ? 'rotate-180' : ''}`} />
              </button>
              {roleOpen && (
                <div className='absolute right-0 z-20 mt-2 w-48 rounded-lg border border-gray-200 bg-white py-1 shadow-lg'>
                  {['Admin', 'Member', 'Viewer'].map((r) => (
                    <button key={r} onClick={() => setRoleOpen(false)} className='w-full px-4 py-2 text-left text-sm hover:bg-gray-50'>{r}</button>
                  ))}
                </div>
              )}
            </div>

            <Link href='/dashboard/project/create-project'>
              <button className='flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800'>
                + Create Project
              </button>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className='mt-8 flex items-center gap-6 border-b border-gray-200'>
          <button onClick={() => setActiveTab('all')} className={`pb-3 text-sm font-semibold relative ${activeTab === 'all' ? 'text-blue-600' : 'text-gray-500'}`}>
            All Projects
            {activeTab === 'all' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
          </button>
          <button onClick={() => setActiveTab('my')} className={`pb-3 text-sm font-semibold relative ${activeTab === 'my' ? 'text-blue-600' : 'text-gray-500'}`}>
            My Projects
            {activeTab === 'my' && <div className='absolute bottom-0 left-0 w-full h-0.5 bg-blue-600' />}
          </button>
        </div>

        {/* Empty State */}
        <div className='mt-16 flex min-h-[50vh] flex-col items-center justify-center text-center'>
          <div className='relative mb-6 h-35 w-45'>
            <Image src='/Emptyproject.svg' alt='No projects' fill className='object-contain opacity-90' priority />
          </div>
          <h2 className='text-base font-semibold text-gray-900'>There is no ongoing project yet</h2>
          <p className='mt-2 max-w-sm text-sm text-gray-500'>Projects will be shown here once created</p>
          <Link href='/dashboard/project/create-project' className='mt-6'>
            <button className='bg-black text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition-all'>
              + Create Your First Project
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Project() {
  return (
    <Suspense fallback={
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    }>
      <ProjectContent />
    </Suspense>
  );
}