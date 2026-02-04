// app/projects/disbursement-solution/page.tsx
'use client';

import ProjectHeader from '@/components/project/disbursement-solution/ProjectHeader';
import TasksSection from '@/components/project/disbursement-solution/TasksSection';
import MembersSection from '@/components/project/disbursement-solution/SidebarSections/MembersSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';

export default function DisbursementSolutionPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* LEFT COLUMN - Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-gray-100">
          <ProjectHeader />
        </div>
        
        <div className="bg-gray-50/50 min-h-full">
          <div className="p-4 sm:p-6 md:p-8">
            <TasksSection />
          </div>
        </div>
      </main>

      {/* RIGHT COLUMN - Sidebar Panel */}
      <aside className="lg:w-[250px] xl:w-[250px] border-l border-gray-100 bg-white overflow-y-auto">
        <div className="px-4 py-2 divide-y divide-gray-100">
          <MembersSection />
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