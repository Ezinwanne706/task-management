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
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm w-full flex flex-col h-full">
      <h3 className="text-[18px] font-medium text-[#3D3D3D] mb-8">
        Project-Level Insights
      </h3>

      <div className="space-y-6">
        {showLoader ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : projectProgressData.length > 0 ? (
          projectProgressData.map((project) => (
            <div
              key={project.id}
              className="flex items-center justify-between gap-4"
            >
              <span
                className="text-[14px] font-medium text-[#5D5D5D] whitespace-nowrap min-w-[150px] truncate"
                title={project.displayTitle}
              >
                {project.displayTitle}
              </span>

              <div className="flex items-center gap-3 flex-1 justify-end">
                <div className="w-32 bg-[#F3F4F6] rounded-full h-[8px] overflow-hidden shrink-0">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${project.progress}%`,
                      backgroundColor: getProgressColor(project.progress),
                    }}
                  />
                </div>
                <span className="text-[14px] font-bold text-[#3D3D3D] w-10 text-right shrink-0">
                  {project.progress}%
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="py-12 text-center border-2 border-dashed border-gray-50 rounded-2xl">
            <p className="text-gray-400 text-sm font-medium">
              No projects available.
            </p>
            <p className="text-gray-300 text-xs mt-1">
              Projects created in your organization will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
