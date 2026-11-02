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
        if (res.data.trend?.length) {
          const points = res.data.trend.map((t) => {
            const d = t.period ? parseISO(t.period) : new Date();
            const label =
              view === "weekly"
                ? `W${format(d, "w")}`
                : format(d, "MMM");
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
    <div className="w-full rounded-3xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm sm:p-6">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl font-medium text-[var(--pt-text)] sm:text-[22px]">
            Projects Trends
          </h3>
          <div className="mt-1 flex items-center gap-1 text-sm font-medium text-[var(--pt-muted)] lowercase sm:text-[18px]">
            showing:
            <div className="relative ml-1 inline-block">
              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value as ProjectFilter)
                }
                className="cursor-pointer appearance-none rounded border-none bg-[var(--pt-accent-soft)] px-3 py-1 pr-8 text-[10px] font-bold text-[var(--pt-accent)] uppercase outline-none sm:text-[12px]"
              >
                <option value="COMPLETED">Projects Completed</option>
                <option value="ON_GOING">Ongoing Projects</option>
              </select>
              <ChevronDown
                size={12}
                className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[var(--pt-accent)]"
              />
            </div>
          </div>
        </div>

        <div className="flex w-full rounded-xl bg-[var(--pt-surface-hover)] p-1 sm:w-auto">
          {(["weekly", "monthly"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 rounded-lg px-5 py-2 text-xs font-bold transition-all sm:text-[14px] ${
                view === v
                  ? "bg-[var(--pt-surface)] text-[var(--pt-text)] shadow-sm"
                  : "text-[var(--pt-muted)]"
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-64 w-full sm:h-80">
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-muted)]" />
          </div>
        ) : mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 5, right: 20, left: -20, bottom: 25 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="var(--pt-border)"
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--pt-muted)" }}
                dy={15}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--pt-muted)" }}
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

      {/* Top project names footer */}
      {!loading && topProjectNames.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-[var(--pt-muted)]">
          <span className="font-semibold text-[var(--pt-text)]">
            Top projects:
          </span>
          {topProjectNames.map((name, i) => (
            <span
              key={`${name}-${i}`}
              className="rounded-full border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-2 py-0.5"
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
      <div className="rounded-lg bg-[var(--pt-text)] p-3 text-[10px] text-[var(--pt-surface)] shadow-xl">
        <p className="mb-1 border-b border-[var(--pt-border)] pb-1 font-bold uppercase">
          {label}
        </p>
        <p className="opacity-80">
          <span className="font-bold text-[var(--pt-surface)]">
            {payload[0].value}
          </span>{" "}
          projects
        </p>
      </div>
    );
  }
  return null;
};