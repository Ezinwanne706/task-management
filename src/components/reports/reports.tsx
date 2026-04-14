"use client";

import { useUser } from "@/context/UserContext"; // Path to the context you shared
import { CompletionRateCard } from "./CompletionRateCard";
import { ProjectInsightsCard } from "./ProjectInsightsCard";
import { TaskTrendsChart } from "./TaskTrendsChart";
import { ProjectTrends } from "./ProjectTrends";
import { Loader2 } from "lucide-react";

const ReportsPage = () => {
  // Use your real context to get the logged-in user
  const { realUser, isLoading } = useUser();

  if (isLoading) {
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
        {realUser && (
          <p className="text-sm text-gray-500">
            Personalized insights for <span className="font-semibold text-indigo-600">{realUser.fullName}</span>
          </p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-stretch">
        <div id='completion-rate'>
          <CompletionRateCard />
        </div>
        <div id='project-insights' className="items-stretch">
          <ProjectInsightsCard />
        </div>
      </div>

      {/* Charts Section */}
      <div className="space-y-6">
        <div id='tasks-graph' className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          {/* We pass realUser.userId from your Context. 
              If the user isn't found/logged in, we show a friendly message.
          */}
          {realUser?.userId ? (
            <TaskTrendsChart userId={realUser.userId} />
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400 gap-2">
              <p>Please log in to view your personal task trends.</p>
            </div>
          )}
        </div>
        
        <div id='projects-graph' className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          <ProjectTrends />
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;