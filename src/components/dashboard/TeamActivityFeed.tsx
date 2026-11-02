"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import Card from "@/components/dashboard/Card";
import ViewAllButton from "@/components/dashboard/ViewAllButton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useUser } from "@/context/UserContext";
import { getRecentActivity } from "@/actions/analytics/getRecentActivity";
import { getUsersAction } from "@/actions/users/getAllUsers";

interface RecentTask {
  createdBy?: string;
  taskStatus?: string;
  title?: string;
  createdAt?: string;
}

interface RecentProject {
  createdBy?: string;
  projectName?: string;
  title?: string;
  createdAt?: string;
}

interface RecentActivityData {
  recentTasks?: RecentTask[];
  recentProjects?: RecentProject[];
}

interface OrgUser {
  id?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
}

interface ActivityItemData {
  name: string;
  action: string;
  target: string;
  time: string;
  type: string;
  initials: string;
}

export default function TeamActivityFeed() {
  const { realUser } = useUser();
  const [activities, setActivities] = useState<ActivityItemData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return "Just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const fetchLiveUpdates = useCallback(async () => {
    if (!realUser?.organizationId) return;

    setIsLoading(true);
    try {
      const [activityRes, usersRes] = await Promise.all([
        getRecentActivity({
          organizationId: realUser.organizationId,
          timeRange: "last7days",
          topLimit: 10,
        }),
        getUsersAction({ pageSize: 100 }),
      ]);

      if (activityRes?.success && activityRes.data) {
        const data = activityRes.data as RecentActivityData;
        const recentTasks = data.recentTasks || [];
        const recentProjects = data.recentProjects || [];
        const userList = Array.isArray(usersRes.data)
          ? (usersRes.data as OrgUser[])
          : [];

        const userMap = new Map(
          userList.map((u) => [String(u.id || u.userId), u]),
        );

        const getMemberInfo = (userId: string) => {
          const user = userMap.get(String(userId));
          if (!user) return { name: "Team Member", initials: "TM" };
          const fName = user.firstName || "";
          const lName = user.lastName || "";
          return {
            name: `${fName} ${lName}`.trim(),
            initials: (fName[0] || "T") + (lName[0] || "M"),
          };
        };

        const taskItems = recentTasks.map((task) => {
          const member = getMemberInfo(task.createdBy || "");
          return {
            ...member,
            action:
              task.taskStatus === "DONE" ? "completed task" : "created task",
            target: task.title || "Untitled Task",
            time: task.createdAt || "",
            type: "TASK",
          };
        });

        const projectItems = recentProjects.map((proj) => {
          const member = getMemberInfo(proj.createdBy || "");
          return {
            ...member,
            action: "created project",
            target: proj.projectName || proj.title || "New Project",
            time: proj.createdAt || "",
            type: "PROJECT",
          };
        });

        const combined = [...taskItems, ...projectItems]
          .sort(
            (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
          )
          .slice(0, 8)
          .map((item) => ({
            ...item,
            time: formatTimeAgo(new Date(item.time)),
          }));

        setActivities(combined);
      }
    } catch (error) {
      console.error("Activity Feed Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [realUser?.organizationId]);

  useEffect(() => {
    fetchLiveUpdates();
  }, [fetchLiveUpdates]);

  return (
    <Card
      width="w-full"
      height="h-full"
      padding="p-6"
      borderRadius="rounded-2xl"
      className="flex flex-col shadow-sm"
    >
      <div className="mb-6 flex shrink-0 items-center justify-between">
        <div className="flex items-center gap-2">
          <Image src="/Calendar13.svg" width={24} height={24} alt="" />
          <h2 className="text-xl font-bold text-[var(--pt-text)]">
            Team Activity
          </h2>
        </div>
        <ViewAllButton href="/dashboard/teamleads" customColor="#1D58D8" />
      </div>

      <div className="flex min-h-[400px] flex-grow flex-col overflow-hidden">
        {isLoading && activities.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-accent)]" />
          </div>
        ) : activities.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-sm text-[var(--pt-muted)]">
            No recent activity found.
          </div>
        ) : (
          <div className="divide-y divide-[var(--pt-border)]">
            {activities.map((activity, idx) => (
              <ActivityItem key={idx} {...activity} />
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}

function ActivityItem({
  name,
  action,
  target,
  time,
  initials,
}: {
  name: string;
  action: string;
  target: string;
  time: string;
  initials: string;
}) {
  return (
    <div className="group flex items-start gap-4 py-4">
      <Avatar className="h-10 w-10 shrink-0 border border-[var(--pt-border)]">
        <AvatarFallback className="bg-[var(--pt-accent-soft)] text-[10px] font-bold text-[var(--pt-accent)] uppercase">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-snug text-[var(--pt-muted)]">
          <span className="font-bold text-[var(--pt-text)]">{name}</span>{" "}
          {action}
        </p>
        <p className="mt-0.5 truncate text-[14px] font-semibold italic text-[var(--pt-muted)]">
          “{target}”
        </p>
        <div className="mt-1 flex items-center gap-2">
          <p className="text-[11px] font-medium text-[var(--pt-muted)]">
            {time}
          </p>
        </div>
      </div>
    </div>
  );
}
