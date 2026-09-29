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
import { ChevronDown, Loader2 } from "lucide-react";
import { getCompletionRates } from "@/actions/analytics/getCompletionRates";
import { format, parseISO } from "date-fns";

type ProjectFilter = "COMPLETED" | "ON_GOING";

interface ProjectTrendsProps {
  organizationId?: string;
  projectId?: string;
  /** Map of { projectId: projectName } — used for tooltips/labels */
  projectNames?: Record<string, string>;
}

interface ChartPoint {
  name: string;
  projects: number;
}

export const ProjectTrends = ({
  organizationId,
  projectId,
  projectNames = {},
}: ProjectTrendsProps) => {
  const [view, setView] = useState<"weekly" | "monthly">("weekly");
  const [filter, setFilter] = useState<ProjectFilter>("COMPLETED");
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  // Top project names, mapped from IDs
  const [topProjectNames, setTopProjectNames] = useState<string[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      const res = await getCompletionRates({
        organizationId,
        projectId,
        groupBy: view === "weekly" ? "week" : "month",
        topLimit: 10,
      });

      if (cancelled) return;

      if (res.success && res.data) {
        // Trend line
        if (res.data.trend?.length) {
          const points = res.data.trend.map((t) => {
            const d = t.period ? parseISO(t.period) : new Date();
            const label =
              view === "weekly" ? `W${format(d, "w")}` : format(d, "MMM");
            return {
              name: label,
              projects:
                filter === "COMPLETED"
                  ? t.completed
                  : t.beforeDeadline + t.onDeadline + t.afterDeadline,
            };
          });
          setChartData(points);
        } else {
          setChartData([]);
        }

        // Top project names (for context)
        if (res.data.byProject?.length) {
          const names = res.data.byProject
            .slice(0, 5)
            .map((p) => projectNames[p.key] || p.key);
          setTopProjectNames(names);
        } else {
          setTopProjectNames([]);
        }
      } else {
        setChartData([]);
        setTopProjectNames([]);
      }

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, filter, organizationId, projectId]);

  const generateYAxisTicks = (data: ChartPoint[]) => {
    const maxVal = Math.max(...data.map((d) => d.projects), 10);
    const upperLimit = Math.ceil(maxVal / 2) * 2;
    return Array.from({ length: upperLimit / 2 + 1 }, (_, i) => i * 2);
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h3 className="text-xl sm:text-[22px] font-medium text-[#1E1E1E]">
            Projects Trends
          </h3>
          <div className="flex items-center gap-1 text-sm sm:text-[18px] text-[#888888] mt-1 lowercase font-medium">
            showing:
            <div className="relative inline-block ml-1">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as ProjectFilter)}
                className="appearance-none bg-blue-50 text-blue-600 text-[10px] sm:text-[12px] font-bold px-3 py-1 pr-8 rounded cursor-pointer outline-none border-none uppercase"
              >
                <option value="COMPLETED">Projects Completed</option>
                <option value="ON_GOING">Ongoing Projects</option>
              </select>
              <ChevronDown
                size={12}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-600 pointer-events-none"
              />
            </div>
          </div>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          {(["weekly", "monthly"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 sm:px-5 py-2 rounded-lg text-xs sm:text-[14px] font-bold transition-all ${
                view === v
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full h-64 sm:h-80">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          </div>
        ) : mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 20, left: -20, bottom: 25 }}
            >
              <CartesianGrid vertical={false} stroke="#E5E6E8" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                dy={15}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                ticks={generateYAxisTicks(chartData)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="linear"
                dataKey="projects"
                stroke="#77D2A9"
                strokeWidth={3}
                dot={{ r: 4, fill: "#5eead4", stroke: "#fff" }}
                activeDot={{ r: 6, fill: "#f97316", stroke: "#fff" }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : null}
      </div>

      {/* Top project names footer — replaces raw IDs with real names */}
      {!loading && topProjectNames.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-600">Top projects:</span>
          {topProjectNames.map((name, i) => (
            <span
              key={`${name}-${i}`}
              className="px-2 py-0.5 rounded-full bg-slate-50 border border-slate-100"
            >
              {name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1e293b] text-white p-3 rounded-lg shadow-xl text-[10px]">
        <p className="font-bold border-b border-slate-600 pb-1 mb-1 uppercase">
          {label}
        </p>
        <p className="text-slate-300">
          <span className="text-white font-bold">{payload[0].value}</span>{" "}
          projects
        </p>
      </div>
    );
  }
  return null;
};
