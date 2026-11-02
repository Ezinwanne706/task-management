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

type TaskFilter = "COMPLETED" | "TO_DO" | "IN_PROGRESS" | "OVERDUE";

interface TaskTrendsChartProps {
  userId?: string;
  organizationId?: string;
  projectId?: string;
  /** When true (default), do not scope by user */
  orgWide?: boolean;
}

interface ChartPoint {
  name: string;
  tasks: number;
}

export const TaskTrendsChart = ({
  userId,
  organizationId,
  projectId,
  orgWide = true,
}: TaskTrendsChartProps) => {
  const [view, setView] = useState<"weekly" | "monthly">("weekly");
  const [filter, setFilter] = useState<TaskFilter>("COMPLETED");
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);

      const assigneeId = orgWide ? undefined : userId;

      const taskStatus =
        filter === "COMPLETED"
          ? "COMPLETED"
          : filter === "TO_DO"
            ? "TO_DO"
            : filter === "IN_PROGRESS"
              ? "IN_PROGRESS"
              : undefined;

      const res = await getCompletionRates({
        organizationId,
        assigneeId,
        projectId,
        taskStatus,
        groupBy: view === "weekly" ? "week" : "month",
        topLimit: 10,
      });

      if (cancelled) return;

      if (res.success && res.data?.trend) {
        const points = res.data.trend.map((t) => {
          const d = t.period ? parseISO(t.period) : new Date();
          const label =
            view === "weekly" ? `W${format(d, "w")}` : format(d, "MMM");
          return { name: label, tasks: t.completed };
        });
        setChartData(points);
      } else {
        setChartData([]);
      }

      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, filter, organizationId, userId, projectId, orgWide]);

  const generateYAxisTicks = (dataArray: ChartPoint[]) => {
    const maxTasks = Math.max(...dataArray.map((d) => d.tasks), 10);
    const upperLimit = Math.ceil(maxTasks / 2) * 2;
    return Array.from({ length: upperLimit / 2 + 1 }, (_, i) => i * 2);
  };

  return (
    <div className="rounded-3xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm sm:p-6">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl font-medium text-[var(--pt-text)] sm:text-[22px]">
            Tasks Trends
          </h3>
          <div className="mt-1 flex items-center gap-1 text-sm font-medium text-[var(--pt-muted)] lowercase sm:text-[18px]">
            SHOWING:
            <div className="relative inline-block">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as TaskFilter)}
                className="cursor-pointer appearance-none rounded border-none bg-[var(--pt-accent-soft)] px-3 py-1 pr-8 text-[10px] font-bold text-[var(--pt-accent)] uppercase outline-none sm:text-[12px]"
              >
                <option value="COMPLETED">Tasks Completed</option>
                <option value="TO_DO">Tasks To-Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="OVERDUE">Overdue</option>
              </select>
              <ChevronDown
                size={12}
                className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[var(--pt-accent)]"
              />
            </div>
          </div>
        </div>

        <div className="flex rounded-xl bg-[var(--pt-surface-hover)] p-1">
          {(["weekly", "monthly"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-lg px-5 py-2 text-[14px] font-bold transition-all ${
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
              margin={{ top: 5, right: 20, left: -20, bottom: 20 }}
            >
              <CartesianGrid vertical={false} stroke="var(--pt-border)" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fill: "var(--pt-muted)" }}
                dy={10}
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
                dataKey="tasks"
                stroke="#77D2A9"
                strokeWidth={3}
                dot={{
                  r: 4,
                  fill: "#5eead4",
                  strokeWidth: 2,
                  stroke: "#fff",
                }}
                activeDot={{ r: 6, fill: "#f97316", stroke: "#fff" }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : null}
      </div>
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
          tasks
        </p>
      </div>
    );
  }
  return null;
};
