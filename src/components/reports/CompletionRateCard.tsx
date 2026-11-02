"use client";

import { useEffect, useState, useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ClipboardList, Loader2 } from "lucide-react";
import { getCompletionRates } from "@/actions/analytics/getCompletionRates";

interface CompletionRateCardProps {
  userId?: string;
  organizationId?: string;
  projectId?: string;
  /**
   * When true, do NOT scope by a specific assignee — show org-wide data.
   * Recommended for the Reports page.
   */
  orgWide?: boolean;
}

export const CompletionRateCard = ({
  userId,
  organizationId,
  projectId,
  orgWide = true, // default to org-wide on Reports
}: CompletionRateCardProps) => {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [breakdown, setBreakdown] = useState({
    before: 0,
    onTime: 0,
    after: 0,
    percentage: 0,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);

      // Only pass assigneeId when we're NOT org-wide.
      const assigneeId = orgWide ? undefined : userId;

      const res = await getCompletionRates({
        organizationId,
        assigneeId,
        projectId,
        groupBy: "month",
        topLimit: 10,
      });

      if (cancelled) return;

      if (res.success && res.data?.deadlineBreakdown) {
        const d = res.data.deadlineBreakdown;
        const total = d.beforeDeadline + d.onDeadline + d.afterDeadline;

        setBreakdown({
          before: d.beforeDeadline,
          onTime: d.onDeadline,
          after: d.afterDeadline,
          percentage:
            total > 0
              ? Math.round(((d.beforeDeadline + d.onDeadline) / total) * 100)
              : 0,
        });
      } else {
        setBreakdown({ before: 0, onTime: 0, after: 0, percentage: 0 });
      }

      setIsLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userId, organizationId, projectId, orgWide]);

  const completionData = useMemo(
    () => [
      { name: "Before deadline", value: breakdown.before, color: "#16A343" },
      { name: "On deadline", value: breakdown.onTime, color: "#656A75" },
      { name: "After deadline", value: breakdown.after, color: "#DC2626" },
    ],
    [breakdown],
  );

  const total = breakdown.before + breakdown.onTime + breakdown.after;

  if (isLoading) {
    return (
      <div className="flex h-[250px] items-center justify-center rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-accent)]" />
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="flex h-[250px] flex-col items-center justify-center rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 text-center shadow-sm">
        <div className="mb-3 rounded-full bg-[var(--pt-surface-hover)] p-4">
          <ClipboardList className="h-8 w-8 text-[var(--pt-muted)]" />
        </div>
        <h3 className="text-[16px] font-medium text-[var(--pt-text)]">
          No completed tasks yet
        </h3>
        <p className="mt-1 max-w-[220px] text-[13px] text-[var(--pt-muted)]">
          Once tasks are completed, the completion rate will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[250px] rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm">
      <h3 className="text-[18px] font-medium text-[var(--pt-text)]">
        Completion Rate
      </h3>
      <p className="mt-1 text-[16px] font-semibold text-[var(--pt-accent)]">
        {breakdown.percentage}%
      </p>

      <div className="mt-2 flex w-full items-center">
        <div className="mb-2 h-32 w-32 min-h-[128px] min-w-[128px] shrink-0">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={completionData}
                  innerRadius={35}
                  outerRadius={60}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {completionData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="ml-6 flex flex-1 items-start">
          <div className="space-y-2">
            {completionData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span
                  className="h-1 w-4 rounded-md"
                  style={{ backgroundColor: item.color }}
                />
                <span className="whitespace-nowrap text-[12px] text-[var(--pt-muted)]">
                  {item.name}
                </span>
              </div>
            ))}
          </div>

          <div className="relative ml-auto">
            <p className="absolute -top-5 right-0 text-[12px] font-medium text-[var(--pt-accent)]">
              Tasks
            </p>
            <div className="space-y-2">
              {completionData.map((item) => (
                <div
                  key={item.name}
                  className="text-right text-[13px] font-medium text-[var(--pt-muted)]"
                >
                  {item.value}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
