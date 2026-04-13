/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useProjects } from '@/context/ProjectContext';
import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
import TasksSection from '@/components/project/disbursement-solution/TasksSection';
import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getProjectBySlug, projects } = useProjects();
  const [isMounting, setIsMounting] = useState(true);
  
  const slug = params.slug as string;
  const project = getProjectBySlug(slug);

  // 1. Handle Hydration/Mounting
  useEffect(() => {
    setIsMounting(false);
  }, []);

  // 2. SOFT GUARD: Prevents the 404 flash during deletion or initial load
  if (!project) {
    // Show spinner if we're still checking localStorage or the project list is empty
    if (isMounting || projects.length === 0) {
      return (
        <div className="h-screen w-full flex items-center justify-center bg-white">
          <Loader2 className="animate-spin text-blue-600" size={32} />
        </div>
      );
    }

    // Fallback UI for when a project is deleted but navigation hasn't finished
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <p className="mt-4 text-sm font-bold text-gray-500">Updating workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-gray-100">
<ProjectHeader project={project} projectId={String(project.id)} />
        </div>
        
        <div className="bg-gray-50/50 min-h-full">
          <div className="p-4 sm:p-6 md:p-8">
            <TasksSection projectId={project.id} />
          </div>
        </div>
      </main>

      {/* SIDEBAR PANEL */}
      <aside className="lg:w-62.5 xl:w-62.5 border-l border-gray-100 bg-white overflow-y-auto">
        <div className="px-4 py-2 divide-y divide-gray-100">
          {/* UPDATED: Pass both projectId and teamLeads */}
          <MembersSection 
            projectId={project.id} 
            teamLeads={project.teamLeads} 
          />
          
          <div id="files-section">
            <FilesSection />
          </div>
          
          <div id="comments-section">
            <CommentsSection />
          </div>
        </div>
      </aside>
    </div>
  );
}