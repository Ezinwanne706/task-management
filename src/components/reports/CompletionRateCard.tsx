"use client";

import { useEffect, useState, useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { useUser } from "@/context/UserContext";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { Loader2, ClipboardList } from "lucide-react"; 
import { isBefore, isAfter, isSameDay, startOfDay } from "date-fns";

export const CompletionRateCard = () => {
  const { realUser } = useUser();
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const taskRes = await getTasksAction({ pageSize: 100 });

        if (taskRes.success) {
          setAllTasks(taskRes.data);
        }
      } catch (error) {
        console.error("Error fetching completion data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = useMemo(() => {
    if (!realUser?.userId || !allTasks.length) {
      return { completionData: [], total: 0, percentage: 0 };
    }

    const userOwnedTasks = allTasks.filter((t) => {
      const isProject = !!t.projectId || t.taskType === 'PROJECT';
      
      if (isProject) {
        // Logic: User must be in the assignees list
        return Array.isArray(t.assignees) && 
               t.assignees.some((a: any) => String(a.userId || a.id) === String(realUser.userId));
      } else {
        // Logic: Personal tasks belong to creator
        return String(t.createdBy) === String(realUser.userId);
      }
    });

    const completedTasks = userOwnedTasks.filter(t => t.isCompleted === true);

    let before = 0;
    let onTime = 0;
    let after = 0;

    completedTasks.forEach((task) => {
      if (!task.deadline) return;

      const deadline = startOfDay(new Date(task.deadline));
      const completionDate = startOfDay(new Date(task.modifiedAt || task.createdAt));

      if (isSameDay(completionDate, deadline)) {
        onTime++;
      } else if (isBefore(completionDate, deadline)) {
        before++;
      } else {
        after++;
      }
    });

    const completionData = [
      { name: "Before deadline", value: before, color: "#16A343" },
      { name: "On deadline", value: onTime, color: "#656A75" },
      { name: "After deadline", value: after, color: "#DC2626" },
    ];

    const totalCount = before + onTime + after;
    const percentage = totalCount > 0 ? Math.round(((before + onTime) / totalCount) * 100) : 0;

    return { completionData, total: totalCount, percentage };
  }, [allTasks, realUser?.userId]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow h-[250px] flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" />
      </div>
    );
  }

  if (stats.total === 0) {
    return (
      <div className="bg-white p-6 rounded-xl shadow h-[250px] flex flex-col items-center justify-center text-center">
        <div className="bg-gray-50 p-4 rounded-full mb-3">
          <ClipboardList className="text-gray-300 w-8 h-8" />
        </div>
        <h3 className="text-[16px] font-medium text-[#3D3D3D]">
          You don&apos;t have any tasks yet
        </h3>
        <p className="text-[13px] text-[#667085] mt-1 max-w-[220px]">
          Once you complete assigned tasks, your completion rate will appear here.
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
        {stats.percentage}%
      </p>

      <div className="mt-2 flex items-center w-full">
        <div className="w-32 h-32 min-w-[128px] min-h-[128px] shrink-0 mb-2">
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.completionData}
                  innerRadius={35}
                  outerRadius={60}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {stats.completionData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="flex flex-1 items-start ml-6">
          <div className="space-y-2">
            {stats.completionData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-sm">
                <span className="w-4 h-1 rounded-md" style={{ backgroundColor: item.color }} />
                <span className="text-[#5D5D5D] text-[12px] whitespace-nowrap">{item.name}</span>
              </div>
            ))}
          </div>

          <div className="ml-auto relative">
            <p className="absolute -top-5 right-0 text-[12px] font-medium text-[#6366F1]">
              Tasks
            </p>
            <div className="space-y-2">
              {stats.completionData.map((item) => (
                <div key={item.name} className="text-[13px] font-medium text-right text-[#5D5D5D]">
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