"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useUser } from "@/context/UserContext";
import { getProjectsAction } from "@/actions/projects/getProject";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getMembers } from "@/actions/members/getMembers";
import { Loader2 } from "lucide-react";

const getProgressColor = (progress: number) => {
  if (progress >= 70) return "#22C556"; // Green
  if (progress >= 30) return "#FFCA28"; // Yellow
  return "#DC2626"; // Red
};

export const ProjectInsightsCard = () => {
  const { realUser } = useUser();
  const [projects, setProjects] = useState<any[]>([]);
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [projectMembersMap, setProjectMembersMap] = useState<Record<string, string[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      // Ensure we have both user ID and Org ID before fetching
      if (!realUser?.userId || !realUser?.organizationId) return;
      
      setIsLoading(true);
      try {
        const [projRes, taskRes] = await Promise.all([
          getProjectsAction(), // Assuming this returns all, we filter below
          getTasksAction({}),
        ]);

        if (projRes.success && projRes.data) {
          // Filter projects by Organization ID immediately
          const filteredByOrg = projRes.data.filter(
            (p: any) => String(p.organizationId) === String(realUser.organizationId)
          );
          
          setProjects(filteredByOrg);
          
          // Only fetch members for projects within the same organization
          const memberPromises = filteredByOrg.map((p: any) => getMembers(p.id));
          const memberResults = await Promise.all(memberPromises);
          
          const newMap: Record<string, string[]> = {};
          filteredByOrg.forEach((p: any, index: number) => {
            const res = memberResults[index];
            newMap[p.id] = res?.success 
                ? (res.data.projectMembers || res.data).map((m: any) => m.userId || m.id) 
                : [];
          });
          
          setProjectMembersMap(newMap);
        }

        if (taskRes.success) setAllTasks(taskRes.data);
      } catch (error) {
        console.error("Error fetching project insights:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [realUser?.userId, realUser?.organizationId]);

  const projectProgressData = useMemo(() => {
    if (!realUser?.userId || !realUser?.organizationId) return [];

    return projects
      .filter((project) => {
        // 1. Must match Organization ID
        const isSameOrg = String(project.organizationId) === String(realUser.organizationId);
        // 2. User must be a member of the project
        const memberIds = projectMembersMap[project.id] || [];
        const isMember = memberIds.includes(realUser.userId);
        
        return isSameOrg && isMember;
      })
      .map((project) => {
        const projectTasks = allTasks.filter((t) => t.projectId === project.id);
        const totalTasks = projectTasks.length;
        
        const completedTasks = projectTasks.filter((t) => {
            const status = (t.taskStatus || t.status || "").toUpperCase();
            return status === "COMPLETED" || status === "DONE";
        }).length;

        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        return {
          id: project.id,
          displayTitle: project.title || project.projectName || project.name || "Untitled Project",
          progress,
        };
      })
      .slice(0, 3);
  }, [projects, allTasks, projectMembersMap, realUser?.userId, realUser?.organizationId]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm w-full h-[300px] flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" />
      </div>
    );
  }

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
        ))}
        
        {projectProgressData.length === 0 && (
          <div className="py-8 text-center border-2 border-dashed border-gray-50 rounded-2xl">
            <p className="text-gray-400 text-sm font-medium">No projects found for your organization.</p>
          </div>
        )}
      </div>
    </div>
  );
};