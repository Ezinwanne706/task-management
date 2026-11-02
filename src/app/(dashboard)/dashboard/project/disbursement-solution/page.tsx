"use client";

import { useProjects } from "@/context/ProjectContext";
import ProjectHeader from "@/components/project/disbursement-solution/ProjectHeader";
import TasksSection from "@/components/project/disbursement-solution/TasksSection";
import MembersSection from "@/components/project/disbursement-solution/SidebarSections/MembersSection";
import FilesSection from "@/components/project/disbursement-solution/SidebarSections/FilesSection";
import CommentsSection from "@/components/project/disbursement-solution/SidebarSections/CommentsSection";
import { notFound } from "next/navigation";
import { useUser } from "@/context/UserContext";

export default function DisbursementSolutionPage() {
  const { getProjectBySlug } = useProjects();
  const { realUser } = useUser();
  const currentUserId = realUser?.userId || "guest-id";

  const project = getProjectBySlug("disbursement-solution");

  if (
    !project ||
    !project.createdBy ||
    !project.status ||
    !project.name ||
    !project.people
  ) {
    return notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--pt-bg)] text-[var(--pt-text)] lg:flex-row">
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-[var(--pt-border)]">
          <ProjectHeader project={project} />
        </div>

        <div className="min-h-full bg-[var(--pt-bg)]">
          <div className="p-4 sm:p-6 md:p-8">
            <TasksSection projectId={project.id} />
          </div>
        </div>
      </main>

      <aside className="overflow-y-auto border-l border-[var(--pt-border)] bg-[var(--pt-surface)] lg:w-62.5 xl:w-62.5">
        <div className="divide-y divide-[var(--pt-border)] px-4 py-2">
          <MembersSection projectId={project.id} />
          <div id="files-section">
            <FilesSection projectId={project.id} />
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
