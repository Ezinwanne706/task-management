"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/context/UserContext";
import { getProjectsAction } from "@/actions/projects/getProject";
import { CompletionRateCard } from "@/components/reports/CompletionRateCard";
import { ProjectInsightsCard } from "@/components/reports/ProjectInsightsCard";
import { TaskTrendsChart } from "@/components/reports/TaskTrendsChart";
import { ProjectTrends } from "@/components/reports/ProjectTrends";
import { Loader2 } from "lucide-react";

const ReportsPage = () => {
  const { realUser, isLoading: userLoading } = useUser();
  const [projectNames, setProjectNames] = useState<Record<string, string>>({});
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!realUser?.organizationId) {
        setIsProjectsLoading(false);
        return;
      }

      setIsProjectsLoading(true);
      try {
        const projRes = await getProjectsAction();

        if (projRes.success && projRes.data) {
          const orgProjects = projRes.data.filter(
            (p: any) =>
              String(p.organizationId) === String(realUser.organizationId),
          );

          const map: Record<string, string> = {};
          orgProjects.forEach((p: any) => {
            const name =
              p.title || p.projectName || p.name || p.id || "Untitled Project";
            if (p.id) map[String(p.id)] = String(name);
          });

          setProjectNames(map);
        }
      } catch (error) {
        console.error("Failed to load projects for name lookup:", error);
      } finally {
        setIsProjectsLoading(false);
      }
    };

    fetchProjects();
  }, [realUser?.organizationId]);

  if (userLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--pt-bg)]">
        <Loader2 className="animate-spin text-[var(--pt-accent)]" size={40} />
      </div>
    );
  }

  const organizationId = realUser?.organizationId || undefined;
  const userId = realUser?.userId || undefined;

  return (
    <div className="mx-auto max-w-full space-y-6 overflow-hidden bg-[var(--pt-bg)] p-4 text-[var(--pt-text)] md:p-8">
      <div id="report" className="mb-2 px-1">
        <h1 className="text-xl font-bold text-[var(--pt-text)] md:text-2xl">
          Reports
        </h1>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:gap-6">
        <div id="completion-rate">
          <CompletionRateCard
            userId={userId}
            organizationId={organizationId}
            orgWide
          />
        </div>
        <div id="project-insights" className="items-stretch">
          <ProjectInsightsCard
            userId={userId}
            organizationId={organizationId}
            projectNames={projectNames}
            isLoadingNames={isProjectsLoading}
          />
        </div>
      </div>

      <div className="space-y-6">
        <div
          id="tasks-graph"
          className="rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm md:p-6"
        >
          <TaskTrendsChart userId={userId} organizationId={organizationId} />
        </div>

        <div
          id="projects-graph"
          className="rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm md:p-6"
        >
          <ProjectTrends
            organizationId={organizationId}
            projectNames={projectNames}
          />
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
