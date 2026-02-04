import { CompletionRateCard } from "./CompletionRateCard";
import { ConsistencyScoreCard } from "./consistencyScoreCard";

import { ProjectInsightsCard } from "./ProjectInsightsCard";
import { TaskTrendsChart } from "./TaskTrendsChart";

const ReportsPage = () => {
  return (
    <div className="p-6 space-y-6">
      {/* Top summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <CompletionRateCard />
        <ConsistencyScoreCard />
        <ProjectInsightsCard />
      </div>

      {/* Main chart */}
      <div className="bg-white rounded-xl p-6 shadow">
        <TaskTrendsChart />
      </div>
    </div>
  );
};

export default ReportsPage;

// "use client";

// export default function Reports () {
//   return (
//     <div>We can be trusted </div>
//   )
// }
