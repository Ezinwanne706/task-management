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
  { name: "Week 1", projects: 2 },
  { name: "Week 2", projects: 1 },
  { name: "Week 3", projects: 3 },
  { name: "Week 4", projects: 4 },
  { name: "Week 5", projects: 2 },
  { name: "Week 6", projects: 1 },
  { name: "Week 7", projects: 3 },
  { name: "Week 8", projects: 0 },
  { name: "Week 9", projects: 5 },
  { name: "Week 10", projects: 1 },
  { name: "Week 11", projects: 0 },
  { name: "Week 12", projects: 0 },
  { name: "Week 13", projects: 1 },
  { name: "Week 14", projects: 1 },
];

const monthlyData = [
  { name: "Jan", projects: 10 },
  { name: "Feb", projects: 12 },
  { name: "Mar", projects: 8 },
  { name: "Apr", projects: 15 },
];

// Custom Tooltip component to match the black box in the screenshot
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
  const maxProjects = Math.max(...data.map((d) => d.projects), 10); // Default to at least 10
  const upperLimit = Math.ceil(maxProjects / 2) * 2; // Round up to the nearest even number

  const ticks = [];
  for (let i = 0; i <= upperLimit; i += 2) {
    ticks.push(i);
  }
  return ticks;
};

export const ProjectTrends = () => {
  const [view, setView] = useState<"weekly" | "monthly">("weekly");
  const data = view === "weekly" ? weeklyData : monthlyData;

  // Calculate dynamic ticks whenever data changes
  const yTicks = generateYAxisTicks(data);
  const yDomain = [0, Math.max(...yTicks)];

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-[22px] font-medium text-[#1E1E1E]">
            Projects Trends
          </h3>
          <div className="flex items-center gap-1 text-[18px] text-[#888888] mt-1 lowercase font-medium">
            SHOWING:
            <button className="flex items-center gap-1 font-medium text-[12px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-1">
              PROJECTS COMPLETED <ChevronDown size={12} />
            </button>
          </div>
        </div>

        {/* Toggle Switch to match screenshot */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setView("weekly")}
            className={`px-5 py-2 rounded-lg text-[14px] font-bold transition-all ${
              view === "weekly"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setView("monthly")}
            className={`px-5 py-2 rounded-lg text-[14px] font-bold transition-all ${
              view === "monthly"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* <div className="w-full h-80"> */}
      <div className="relative w-full h-80 min-h-[320px] min-w-0 overflow-hidden">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%" minHeight={320}>
            <LineChart
              data={data}
              margin={{ top: 5, right: 20, left: -20, bottom: 25 }}
            >
              <CartesianGrid vertical={false} stroke="#E5E6E8" />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                dy={15}
                angle={-35}
                textAnchor="end"
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                ticks={yTicks} // Now dynamic!
                domain={yDomain} // Ensures the scale matches the ticks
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
                type="linear"
                dataKey="projects"
                stroke="#77D2A9"
                strokeWidth={3}
                dot={{ r: 4, fill: "#5eead4", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{
                  r: 6,
                  fill: "#f97316",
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