/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useProjects } from '@/context/ProjectContext';
import { useUser } from '@/context/UserContext'; 
import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
import TasksSection from '@/components/project/disbursement-solution/TasksSection';
import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
import FileandComments from '@/components/project/disbursement-solution/SidebarSections/FilesandComments';
import { useEffect, useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  
  // 1. Destructure 'isLoading' (or whatever your context naming is) from useProjects
  const { getProjectBySlug, projects, isLoading: projectsLoading } = useProjects();
  const { realUser, isLoading: authLoading } = useUser();
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const slug = params.slug as string;

  const project = useMemo(() => {
    let found = getProjectBySlug(slug);
    if (!found && slug.includes('-')) {
      const idSuffix = slug.split('-').pop();
      found = projects.find(p => p.id.endsWith(idSuffix || ''));
    }
    return found;
  }, [slug, getProjectBySlug, projects]);

  if (authLoading || projectsLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-blue-600" size={32} />
          <p className="text-sm text-gray-500 font-medium">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white p-4 text-center">
        <h2 className="text-xl font-bold text-gray-800">Project Not Found</h2>
        <p className="text-gray-500 mt-2">We couldn't find the project you're looking for.</p>
        <button 
          onClick={() => router.push('/dashboard/projects/project')}
          className="mt-6 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const currentUserId = realUser?.userId || realUser?.email || "";

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row relative">
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-gray-100">
          <ProjectHeader project={project} />
        </div>
        
        <div className="min-h-full">
          <TasksSection projectId={project.id} />
        </div>
      </main>

      <aside className="lg:w-64 xl:w-72 border-l border-gray-100 bg-white overflow-y-auto">
        <div className="px-4 py-2 divide-y divide-gray-100">
          <MembersSection projectId={project.id} />
          <FilesSection projectId={project.id} />
          <CommentsSection 
            projectId={project.id} 
            currentUserId={currentUserId} 
            onViewAll={() => setIsDrawerOpen(true)} 
          />
        </div>
      </aside>
      
      <FileandComments 
        projectId={project.id}
        currentUserId={currentUserId}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />
    </div>
  );
}