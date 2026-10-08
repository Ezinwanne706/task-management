"use client";

import { useParams, useRouter } from "next/navigation";
import { useProjects } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";
import ProjectHeader from "@/components/project/disbursement-solution/ProjectHeader";
import TasksSection from "@/components/project/disbursement-solution/TasksSection";
import MembersSection from "@/components/project/disbursement-solution/SidebarSections/MembersSection";
import FilesSection from "@/components/project/disbursement-solution/SidebarSections/FilesSection";
import CommentsSection from "@/components/project/disbursement-solution/SidebarSections/CommentsSection";
import FileandComments from "@/components/project/disbursement-solution/SidebarSections/FilesandComments";
import { useState, useMemo } from "react";
import { Loader2 } from "lucide-react";

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();

  const {
    getProjectBySlug,
    projects,
    isLoading: projectsLoading,
  } = useProjects();
  const { realUser, isLoading: authLoading } = useUser();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const slug = params.slug as string;

  const project = useMemo(() => {
    let found = getProjectBySlug(slug);
    if (!found && slug.includes("-")) {
      const idSuffix = slug.split("-").pop();
      found = projects.find((p) => p.id.endsWith(idSuffix || ""));
    }
    return found;
  }, [slug, getProjectBySlug, projects]);

  if (authLoading || projectsLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--pt-bg)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="animate-spin text-[var(--pt-accent)]" size={32} />
          <p className="text-sm font-medium text-[var(--pt-muted)]">
            Loading project details...
          </p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-[var(--pt-bg)] p-4 text-center">
        <h2 className="text-xl font-bold text-[var(--pt-text)]">
          Project Not Found
        </h2>
        <p className="mt-2 text-[var(--pt-muted)]">
          We couldn&apos;t find the project you&apos;re looking for.
        </p>
        <button
          type="button"
          onClick={() => router.push("/dashboard/projects/project")}
          className="mt-6 rounded-lg bg-[var(--pt-text)] px-4 py-2 text-[var(--pt-bg)] transition-colors hover:opacity-90"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const currentUserId = realUser?.userId || realUser?.email || "";

  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--pt-bg)] text-[var(--pt-text)] lg:flex-row">
      <main className="flex-1 overflow-y-auto">
        <div className="border-b border-[var(--pt-border)]">
          <ProjectHeader project={project} />
        </div>

        <div className="min-h-full">
          <TasksSection projectId={project.id} />
        </div>
      </main>

      {/* Right rail — must use theme surface so section titles stay visible */}
      <aside className="overflow-y-auto border-l border-[var(--pt-border)] bg-[var(--pt-surface)] lg:w-64 xl:w-72">
        <div className="divide-y divide-[var(--pt-border)] px-4 py-2">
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
