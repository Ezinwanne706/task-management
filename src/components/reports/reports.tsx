"use client";
import { CompletionRateCard } from "./CompletionRateCard";
//import { ConsistencyScoreCard } from "./consistencyScoreCard";<ConsistencyScoreCard />

import { ProjectInsightsCard } from "./ProjectInsightsCard";
import { TaskTrendsChart } from "./TaskTrendsChart";
import { ProjectTrends } from "./ProjectTrends";

const ReportsPage = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Top summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CompletionRateCard />
       
        <ProjectInsightsCard />
      </div>

      {/* Task Trends Chart */}
      <div className="bg-white rounded-xl p-6 shadow">
        <TaskTrendsChart />
      </div>

      {/* Project Trends Chart */}
      <div className="bg-white rounded-xl p-6 shadow">
        <ProjectTrends />
      </div>
    </div>
  );
};

export default ReportsPage;