// app/projects/disbursement-solution/page.tsx
'use client';

import { useParams } from 'next/navigation';
import { useProjects } from '@/context/ProjectContext';
import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
import TasksSection from '@/components/project/disbursement-solution/TasksSection';
import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
import { notFound } from 'next/navigation';
import { useUser } from '@/context/UserContext';

export default function DisbursementSolutionPage() {
  const params = useParams();
  const { getProjectBySlug } = useProjects();
  const { realUser } = useUser(); 
  const currentUserId = realUser?.userId|| 'guest-id';
  
  const project = getProjectBySlug('disbursement-solution');

  if (!project) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-gray-100">
          <ProjectHeader project={project} />
        </div>
        
        <div className="bg-gray-50/50 min-h-full">
          <div className="p-4 sm:p-6 md:p-8">
            <TasksSection projectId={project.id} />
          </div>
        </div>
      </main>

      {/* RIGHT COLUMN - Sidebar Panel */}
      <aside className="lg:w-[250px] xl:w-[250px] border-l border-gray-100 bg-white overflow-y-auto">
        <div className="px-4 py-2 divide-y divide-gray-100">
          {/* Pass teamLeads prop */}
          <MembersSection projectId={project.id} />
          <div id="files-section">
            <FilesSection projectId={project.id} />
          </div>
          <div id="comments-section">
            <CommentsSection projectId={project.id} 
               currentUserId={currentUserId}  />
          </div>
        </div>
      </aside>
    </div>
  );
}