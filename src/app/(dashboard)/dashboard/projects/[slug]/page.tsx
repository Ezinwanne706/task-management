/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useProjects } from '@/context/ProjectContext';
import { useUser } from '@/context/UserContext'; 
import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
import TasksSection from '@/components/project/disbursement-solution/TasksSection';
import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
import { useEffect, useState, useMemo } from 'react';
import { Loader2 } from 'lucide-react';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getProjectBySlug, projects } = useProjects();
  const { realUser, isLoading: authLoading } = useUser();
  
  const [isMounting, setIsMounting] = useState(true);
  
  const slug = params.slug as string;
  const project = useMemo(() => {
    let found = getProjectBySlug(slug);
    
    if (!found && slug.includes('-')) {
      const idSuffix = slug.split('-').pop();
      found = projects.find(p => p.id.endsWith(idSuffix || ''));
    }
    
    return found;
  }, [slug, getProjectBySlug, projects]);

  useEffect(() => {
    setIsMounting(false);
  }, []);

  // Handle loading states
  if (authLoading || (isMounting && projects.length === 0)) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  // Handle Project Not Found
  if (!project) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white p-4 text-center">
        <h2 className="text-xl font-bold text-gray-800">Project Not Found</h2>
        <p className="text-gray-500 mt-2">We couldn't find a project matching this link.</p>
        <button 
          onClick={() => router.push('/dashboard/projects/project')}
          className="mt-6 px-4 py-2 bg-black text-white rounded-lg"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const currentUserId =  realUser?.userId || realUser?.email || "";

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-gray-100">
          {/* projectid={String(project.id)} */}
<ProjectHeader project={project}  />
        </div>
        
        <div className="bg-gray-50/50 min-h-full">
          <div className="p-4 sm:p-6 md:p-8">
            <TasksSection projectId={project.id} />
          </div>
        </div>
      </main>

      <aside className="lg:w-64 xl:w-72 border-l border-gray-100 bg-white overflow-y-auto">
        <div className="px-4 py-2 divide-y divide-gray-100">
          <MembersSection projectId={project.id} />
          
          <div id="files-section">
            <FilesSection />
          </div>
          
          <div id="comments-section">
            <CommentsSection 
               projectId={project.id} 
               currentUserId={currentUserId} 
            />
          </div>
        </div>
      </aside>
    </div>
  );
}