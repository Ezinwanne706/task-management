'use client';

import React from 'react';
import { ChevronDown, ListFilter, Users } from 'lucide-react';
import ProjectCard from '@/components/project/project/projectCard';
import Link from 'next/link';
import { useProjects } from '@/context/ProjectContext';

export default function ProjectDashboard() {
  const { projects } = useProjects();

  const mappedProjects = projects.map((project) => {
    const rawPriority = project.projectPriority || project.priority || 'LOW';
    const formattedPriority = (rawPriority.charAt(0).toUpperCase() + rawPriority.slice(1).toLowerCase()) as 'High' | 'Mid' | 'Low';

    return {
      project: project,  
      title: project.title || project.name,
      priority: formattedPriority,
      progress: project.progress || 0,
      tasks: `${project.tasks?.completed || 0}/${project.tasks?.total || 0}`,
      notifications: project.tasks?.dueSoon || 0,

      dueDate: project.deadline 
        ? new Date(project.deadline).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          })
        : 'N/A',
        
      slug: project.slug
    };
  });

  return (
    <div className='min-h-screen bg-[#F9FAFB] p-5'>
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
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50'>
            <ListFilter size={18} className='text-gray-400' /> Status <ChevronDown size={16} />
          </button>
          <button className='flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50'>
            <ListFilter size={18} className='text-gray-400' /> Role <ChevronDown size={16} />
          </button>
          <Link href='/dashboard/project/create-project'>
            <button className='rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800'>
              + Create Project
            </button>
          </Link>
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'>
        {mappedProjects.map((projectData, idx) => (
          <ProjectCard key={idx} {...projectData} />
        ))}
      </div>
    </div>
  );
}