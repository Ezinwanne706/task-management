'use client';

import { ChevronDown, ListFilter, Users } from 'lucide-react';
import ProjectCard from './projectCard';
import Link from 'next/link';
import { useProjects } from '@/context/ProjectContext';

export default function ProjectDashboard() {
  const { projects } = useProjects();

  // Map priority to the format expected by ProjectCard
  const mappedProjects = projects.map(project => ({
    title: project.projectName,
    priority: project.priority.charAt(0).toUpperCase() + project.priority.slice(1) as 'High' | 'Mid' | 'Low',
    progress: project.progress,
    tasks: `${project.tasks.completed}/${project.tasks.total}`,
    notifications: project.tasks.dueSoon,
    dueDate: new Date(project.deadline).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).replace(/\//g, '/'),
    slug: project.slug
  }));

  return (
    <div className='min-h-screen bg-[#F9FAFB] p-5'>
      {/* HEADER */}
      <div className='mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6'>
        <div>
          <div className='flex items-center gap-3 mb-2'>
            <div className='p-2 bg-blue-600 rounded-lg'>
              <Users size={20} className='text-white' />
            </div>
            <h1 className='text-2xl font-black text-gray-900'>Projects</h1>
          </div>
          <p className='text-sm font-medium text-gray-500'>
            You're viewing projects you're currently part of
          </p>
        </div>

        <div className='flex gap-3'>
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
            <ListFilter size={18} className='text-gray-400' /> Status{' '}
            <ChevronDown size={16} />
          </button>
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'>
            <ListFilter size={18} className='text-gray-400' /> Role{' '}
            <ChevronDown size={16} />
          </button>
          <Link href='/dashboard/project/create-project'>
            <button className='flex w-full items-center justify-center gap-2 rounded-lg bg-black px-3 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 sm:w-auto sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'>
              + Create Project
            </button>
          </Link>
        </div>
      </div>

      {/* GRID */}
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        {mappedProjects.map((project, idx) => (
          <ProjectCard key={idx} {...project} />
        ))}
      </div>
    </div>
  );
}