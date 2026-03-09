"use client";
import { CompletionRateCard } from "./CompletionRateCard";
import { ProjectInsightsCard } from "./ProjectInsightsCard";
import { TaskTrendsChart } from "./TaskTrendsChart";
import { ProjectTrends } from "./ProjectTrends";

const ReportsPage = () => {
  return (
    <div className="p-4 md:p-8 space-y-6 max-w-full overflow-hidden mx-auto bg-gray-50/50">
      
      <div id ='report' className="mb-2 px-1">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">Reports</h1>
      </div>

      {/* Grid with a small gap (gap-4) and items-stretch for equal height */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-stretch">
        <div id='completion-rate'>
        <CompletionRateCard /></div>
        <div id='project-insights' className="items-stretch">
        <ProjectInsightsCard /></div>
      </div>

      {/* Charts Section */}
      <div className="space-y-6">
        <div id='tasks-graph'className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          <TaskTrendsChart />
        </div>
        <div id='projects-graph' className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100">
          <ProjectTrends />
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;