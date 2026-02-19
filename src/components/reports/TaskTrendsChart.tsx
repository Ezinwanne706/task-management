"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

const weeklyData = [
  { name: "Week 1", tasks: 13 }, { name: "Week 2", tasks: 6 },
  { name: "Week 3", tasks: 8 }, { name: "Week 4", tasks: 14 },
  { name: "Week 5", tasks: 12 }, { name: "Week 6", tasks: 6 },
  { name: "Week 7", tasks: 8 }, { name: "Week 8", tasks: 0 },
  { name: "Week 9", tasks: 16 }, { name: "Week 10", tasks: 3 },
  { name: "Week 11", tasks: 1 }, { name: "Week 12", tasks: 1 },
  { name: "Week 13", tasks: 1 }, { name: "Week 14", tasks: 1 },
];

const monthlyData = [
  { name: "Jan", tasks: 40 }, { name: "Feb", tasks: 55 },
  { name: "Mar", tasks: 48 }, { name: "Apr", tasks: 70 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1e293b] text-white p-3 rounded-lg shadow-xl text-[10px]">
        <p className="font-bold border-b border-slate-600 pb-1 mb-1 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-slate-300">
          <span className="text-white font-bold">{payload[0].value}</span> tasks completed
        </p>
      </div>
    );
  }
  return null;
};

const generateYAxisTicks = (data: { tasks: number }[]) => {
  const maxTasks = Math.max(...data.map((d) => d.tasks), 10);
  const upperLimit = Math.ceil(maxTasks / 2) * 2;
  const ticks = [];
  for (let i = 0; i <= upperLimit; i += 2) { ticks.push(i); }
  return ticks;
};

export const TaskTrendsChart = () => {
  const [view, setView] = useState<"weekly" | "monthly">("weekly");
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const data = view === "weekly" ? weeklyData : monthlyData;
  const yTicks = generateYAxisTicks(data);
  const yDomain = [0, Math.max(...yTicks)];

  useEffect(() => {
    setMounted(true);
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Helper to prevent X-axis crowding on mobile
  const formatXAxis = (tickItem: string) => {
    if (!isMobile) return tickItem;
    // On mobile, convert "Week 14" to "W14" to save space
    return tickItem.replace("Week ", "W");
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm">
      {/* Responsive Header: Stacks on mobile */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h3 className="text-xl sm:text-[22px] font-medium text-[#1E1E1E]">
            Tasks Trends
          </h3>
          <div className="flex flex-wrap items-center gap-1 text-sm sm:text-[18px] text-[#888888] mt-1 lowercase font-medium">
            SHOWING:
            <button className="flex items-center gap-1 font-medium text-[10px] sm:text-[12px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-1">
               suppressHydrationWarning={true}
              TASKS COMPLETED <ChevronDown size={12} />
            </button>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setView("weekly")}
            className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-[14px] font-bold transition-all ${
              view === "weekly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
            }`}
             suppressHydrationWarning={true}
          >
            Weekly
          </button>
          <button
            onClick={() => setView("monthly")}
            className={`flex-1 sm:flex-none px-4 sm:px-5 py-2 rounded-lg text-xs sm:text-[14px] font-bold transition-all ${
              view === "monthly" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
            }`}
             suppressHydrationWarning={true}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative w-full h-64 sm:h-80 min-w-0">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ 
                top: 5, 
                right: isMobile ? 10 : 20, 
                left: isMobile ? -30 : -20, 
                bottom: 20 
              }}
            >
              <CartesianGrid vertical={false} stroke="#E5E6E8" />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: isMobile ? 9 : 10, fill: "#94a3b8" }}
                dy={10}
                interval={isMobile && view === "weekly" ? 1 : 0} // Skips every other label on mobile weekly view
                tickFormatter={formatXAxis}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                ticks={yTicks}
                domain={yDomain}
              />

              <Tooltip content={<CustomTooltip />} />

              <Line
                type="linear"
                dataKey="tasks"
                stroke="#77D2A9"
                strokeWidth={isMobile ? 2 : 3}
                dot={{ r: isMobile ? 2 : 4, fill: "#5eead4", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6, fill: "#f97316", stroke: "#fff" }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};