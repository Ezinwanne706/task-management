"use client";

import { useEffect, useState } from "react";
import { useUser } from "@/context/UserContext"; 
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getProjectsAction } from "@/actions/projects/getProject";
import { CompletionRateCard } from "@/components/reports/CompletionRateCard";
import { ProjectInsightsCard } from "@/components/reports/ProjectInsightsCard";
import { TaskTrendsChart } from "@/components/reports/TaskTrendsChart";
import { ProjectTrends } from "@/components/reports/ProjectTrends";
import { Loader2 } from "lucide-react";

const ReportsPage = () => {
  const { realUser, isLoading: userLoading } = useUser();
  const [tasks, setTasks] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(true);

  useEffect(() => {
    const fetchReportData = async () => {
      if (!realUser?.organizationId) return;
      
      setIsDataLoading(true);
      try {
        const [taskRes, projRes] = await Promise.all([
          
          getTasksAction({ pageSize: 100 }), 
          getProjectsAction(),
        ]);

        if (taskRes.success) {
          setTasks(taskRes.data);
        }

        if (projRes.success && projRes.data) {
          const orgProjects = projRes.data.filter(
            (p: any) => String(p.organizationId) === String(realUser.organizationId)
          );
          setProjects(orgProjects);
        }
      } catch (error) {
        console.error("Failed to load report data:", error);
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchReportData();
  }, [realUser?.organizationId]);

  if (userLoading || isDataLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden mx-auto bg-gray-50/50">
      <div id='report' className="mb-2 px-1">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">Reports</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-stretch">
        <div id='completion-rate'>
          <CompletionRateCard tasks={tasks} isLoading={false} />
        </div>
        <div id='project-insights' className="items-stretch">
          <ProjectInsightsCard projects={projects} allTasks={tasks} />
        </div>
      </div>

      <div className="space-y-6">
        <div id='tasks-graph' className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          
          <TaskTrendsChart userId={realUser?.userId || ""} tasks={tasks} />
        </div>
        
        <div id='projects-graph' className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          
          <ProjectTrends projects={projects} allTasks={tasks} />
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;