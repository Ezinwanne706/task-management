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
  { name: "Week 1", projects: 2 }, { name: "Week 2", projects: 1 },
  { name: "Week 3", projects: 3 }, { name: "Week 4", projects: 4 },
  { name: "Week 5", projects: 2 }, { name: "Week 6", projects: 1 },
  { name: "Week 7", projects: 3 }, { name: "Week 8", projects: 0 },
  { name: "Week 9", projects: 5 }, { name: "Week 10", projects: 1 },
  { name: "Week 11", projects: 0 }, { name: "Week 12", projects: 0 },
  { name: "Week 13", projects: 1 }, { name: "Week 14", projects: 1 },
];

const monthlyData = [
  { name: "Jan", projects: 10 }, { name: "Feb", projects: 12 },
  { name: "Mar", projects: 8 }, { name: "Apr", projects: 15 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1e293b] text-white p-3 rounded-lg shadow-xl text-[10px]">
        <p className="font-bold border-b border-slate-600 pb-1 mb-1 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-slate-300">
          <span className="text-white font-bold">{payload[0].value}</span> projects
          completed
        </p>
      </div>
    );
  }
  return null;
};

const generateYAxisTicks = (data: { projects: number }[]) => {
  const maxProjects = Math.max(...data.map((d) => d.projects), 10);
  const upperLimit = Math.ceil(maxProjects / 2) * 2;
  const ticks = [];
  for (let i = 0; i <= upperLimit; i += (upperLimit > 20 ? 10 : 2)) {
    ticks.push(i);
  }
  return ticks;
};

export const ProjectTrends = () => {
  const [view, setView] = useState<"weekly" | "monthly">("weekly");
  const data = view === "weekly" ? weeklyData : monthlyData;

  const yTicks = generateYAxisTicks(data);
  const yDomain = [0, Math.max(...yTicks)];
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="bg-white p-4 md:p-6 rounded-3xl border border-slate-100 shadow-sm w-full overflow-hidden">
      {/* Header stacks on mobile, row on tablet/desktop */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="w-full sm:w-auto">
          <h3 className="text-[20px] md:text-[22px] font-bold text-[#1E1E1E]">
            Projects Trends
          </h3>
          <div className="flex items-center gap-1 text-[14px] md:text-[18px] text-[#888888] mt-1 lowercase font-medium">
            showing:
            <button className="flex items-center gap-1 font-bold text-[10px] text-blue-600 bg-blue-50 px-2 py-1 rounded ml-1 whitespace-nowrap">
              PROJECTS COMPLETED <ChevronDown size={12} />
            </button>
          </div>
        </div>

        {/* Full width toggle on mobile */}
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setView("weekly")}
            className={`flex-1 sm:px-5 py-2 rounded-lg text-[12px] md:text-[14px] font-bold transition-all ${
              view === "weekly"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setView("monthly")}
            className={`flex-1 sm:px-5 py-2 rounded-lg text-[12px] md:text-[14px] font-bold transition-all ${
              view === "monthly"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Chart Area with tilted labels for long "Week X" strings */}
      <div className="relative w-full h-[320px] md:h-80 min-w-0">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 5, right: 10, left: -25, bottom: 40 }}
            >
              <CartesianGrid vertical={false} stroke="#E5E6E8" strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: 500 }}
                interval={view === "weekly" ? 1 : 0} 
                angle={-45}
                textAnchor="end"
                dy={10}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: 500 }}
                ticks={yTicks}
                domain={yDomain}
              />

              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "#cbd5e1",
                  strokeWidth: 1,
                  strokeDasharray: "5 5",
                }}
              />

              <Line
                type="monotone"
                dataKey="projects"
                stroke="#77D2A9"
                strokeWidth={3}
                dot={{ r: 3, fill: "#77D2A9", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{
                  r: 5,
                  fill: "#3b82f6",
                  strokeWidth: 2,
                  stroke: "#fff",
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};