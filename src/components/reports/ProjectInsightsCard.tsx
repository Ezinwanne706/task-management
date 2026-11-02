"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { getCompletionRates } from "@/actions/analytics/getCompletionRates";

const getProgressColor = (progress: number) => {
  if (progress >= 70) return "#22C556";
  if (progress >= 30) return "#FFCA28";
  return "#DC2626";
};

interface ProjectInsightsCardProps {
  organizationId?: string;
  userId?: string;
  projectId?: string;
  projectNames?: Record<string, string>;
  isLoadingNames?: boolean;
  /** When true (default), do not scope by user */
  orgWide?: boolean;
}

interface ProjectInsightRow {
  id: string;
  displayTitle: string;
  progress: number;
  totalTasks: number;
}

export const ProjectInsightsCard = ({
  organizationId,
  userId,
  projectId,
  projectNames = {},
  isLoadingNames = false,
  orgWide = true,
}: ProjectInsightsCardProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [projectProgressData, setProjectProgressData] = useState<
    ProjectInsightRow[]
  >([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);

      const assigneeId = orgWide ? undefined : userId;

      const res = await getCompletionRates({
        organizationId,
        assigneeId,
        projectId,
        groupBy: "month",
        topLimit: 3,
      });

      if (cancelled) return;

      if (res.success && res.data?.byProject?.length) {
        const rows: ProjectInsightRow[] = res.data.byProject
          .slice(0, 3)
          .map((p) => ({
            id: p.key,
            displayTitle: projectNames[p.key] || p.key,
            progress: Math.round(p.completionRate),
            totalTasks: p.total,
          }));
        setProjectProgressData(rows);
      } else {
        setProjectProgressData([]);
      }

      setIsLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationId, userId, projectId, orgWide]);

  // Re-map titles when the name lookup completes
  useEffect(() => {
    if (!projectNames || Object.keys(projectNames).length === 0) return;
    setProjectProgressData((prev) =>
      prev.map((row) => ({
        ...row,
        displayTitle: projectNames[row.id] || row.id,
      })),
    );
  }, [projectNames]);

  const showLoader =
    isLoading || (isLoadingNames && projectProgressData.length === 0);

  return (
    <div className="flex h-full w-full flex-col rounded-3xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm">
      <h3 className="mb-8 text-[18px] font-medium text-[var(--pt-text)]">
        Project-Level Insights
      </h3>

      <div className="space-y-6">
        {showLoader ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--pt-muted)]" />
          </div>
        ) : projectProgressData.length > 0 ? (
          projectProgressData.map((project) => (
            <div
              key={project.id}
              className="flex items-center justify-between gap-4"
            >
              <span
                className="min-w-[150px] truncate text-[14px] font-medium whitespace-nowrap text-[var(--pt-muted)]"
                title={project.displayTitle}
              >
                {project.displayTitle}
              </span>

              <div className="flex flex-1 items-center justify-end gap-3">
                <div className="h-[8px] w-32 shrink-0 overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${project.progress}%`,
                      backgroundColor: getProgressColor(project.progress),
                    }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right text-[14px] font-bold text-[var(--pt-text)]">
                  {project.progress}%
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-[var(--pt-border)] py-12 text-center">
            <p className="text-sm font-medium text-[var(--pt-muted)]">
              No projects available.
            </p>
            <p className="mt-1 text-xs text-[var(--pt-muted)] opacity-70">
              Projects created in your organization will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
