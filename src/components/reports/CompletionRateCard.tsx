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
      <div className="bg-white p-6 rounded-xl shadow h-[250px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow h-[250px] flex flex-col items-center justify-center text-center">
        <div className="bg-gray-50 p-4 rounded-full mb-3">
          <ClipboardList className="text-gray-300 w-8 h-8" />
        </div>
        <h3 className="text-[16px] font-medium text-[#3D3D3D]">
          No completed tasks yet
        </h3>
        <p className="text-[13px] text-[#667085] mt-1 max-w-[220px]">
          Once tasks are completed, the completion rate will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow min-h-[250px]">
      <h3 className="text-[18px] font-medium text-[#3D3D3D]">
        Completion Rate
      </h3>
      <p className="text-[16px] font-semibold mt-1 text-[#6366F1]">
        {breakdown.percentage}%
      </p>

      <div className="mt-2 flex items-center w-full">
        <div className="w-32 h-32 min-w-[128px] min-h-[128px] shrink-0 mb-2">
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

        <div className="flex flex-1 items-start ml-6">
          <div className="space-y-2">
            {completionData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span
                  className="w-4 h-1 rounded-md"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[#5D5D5D] text-[12px] whitespace-nowrap">
                  {item.name}
                </span>
              </div>
            ))}
          </div>

          <div className="ml-auto relative">
            <p className="absolute -top-5 right-0 text-[12px] font-medium text-[#6366F1]">
              Tasks
            </p>
            <div className="space-y-2">
              {completionData.map((item) => (
                <div
                  key={item.name}
                  className="text-[13px] font-medium text-right text-[#5D5D5D]"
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
