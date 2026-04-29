"use client";

import React, { useMemo } from "react";
import { useUser } from "@/context/UserContext";

const getProgressColor = (progress: number) => {
  if (progress >= 70) return "#22C556"; // Green
  if (progress >= 30) return "#FFCA28"; // Yellow
  return "#DC2626"; // Red
};

interface ProjectInsightsCardProps {
  projects: any[];
  allTasks: any[];
}

export const ProjectInsightsCard = ({ projects, allTasks }: ProjectInsightsCardProps) => {
  const { realUser } = useUser();

  const projectProgressData = useMemo(() => {
    // If there are no projects provided by the parent, return empty
    if (!projects || projects.length === 0) return [];

    return projects
      .map((project) => {
        // Find all tasks associated with THIS project from the global list
        const projectTasks = allTasks.filter((t) => t.projectId === project.id);
        const totalTasks = projectTasks.length;
        
        // Calculate progress based on completion status
        const completedTasks = projectTasks.filter((t) => {
            const status = (t.taskStatus || t.status || "").toUpperCase();
            return status === "COMPLETED" || status === "DONE" || t.isCompleted === true;
        }).length;

        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
          id: project.id,
          displayTitle: project.title || project.projectName || project.name || "Untitled Project",
          progress,
          totalTasks 
        };
      })
      .slice(0, 3); 
  }, [projects, allTasks]); 

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm w-full flex flex-col h-full">
      <h3 className="text-[18px] font-medium text-[#3D3D3D] mb-8">
        Project-Level Insights
      </h3>

      <div className="space-y-6">
        {projectProgressData.map((project) => (
          <div key={project.id} className="flex items-center justify-between gap-4">
            <span className="text-[14px] font-medium text-[#5D5D5D] whitespace-nowrap min-w-[150px] truncate">
              {project.displayTitle}
            </span>

            <div className="flex items-center gap-3 flex-1 justify-end">
              <div className="w-32 bg-[#F3F4F6] rounded-full h-[8px] overflow-hidden shrink-0">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ 
                    width: `${project.progress}%`,
                    backgroundColor: getProgressColor(project.progress) 
                  }}
                />
              </div>

              <span className="text-[14px] font-bold text-[#3D3D3D] w-10 text-right shrink-0">
                {project.progress}%
              </span>
            </div>
          </div>
        ))}
        
        {projectProgressData.length === 0 && (
          <div className="py-12 text-center border-2 border-dashed border-gray-50 rounded-2xl">
            <p className="text-gray-400 text-sm font-medium">No projects available.</p>
            <p className="text-gray-300 text-xs mt-1">Projects created in your organization will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};