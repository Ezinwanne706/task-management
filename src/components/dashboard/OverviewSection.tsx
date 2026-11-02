"use client";

import React, { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import { Loader2, ArrowRight } from "lucide-react";
import Card from "./Card";
import ViewAllButton from "@/components/dashboard/ViewAllButton";
import TasksModal, {
  TaskOverviewCategory,
} from "@/components/dashboard/TaskModal";
import { useDashboardData } from "./Dashboard";
import { useUser } from "@/context/UserContext";
import { getCompletionRates } from "@/actions/analytics/getCompletionRates";
import Cookies from "js-cookie";

const CHANGE_REQUEST_HREF = "/dashboard/changeRequest";

type MetricTone = "amber" | "red" | "blue" | "green" | "default";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  showViewAll?: boolean;
  viewAllLink?: string;
  onViewAll?: () => void;
  /** Accent tone — backgrounds come from --pt-metric-* tokens */
  tone?: MetricTone;
  iconSrc: string;
  index?: number;
  footerContent?: React.ReactNode;
}

const TONE_STYLES: Record<
  MetricTone,
  { bg: string; border: string; accent: string }
> = {
  amber: {
    bg: "bg-[var(--pt-metric-amber-bg)]",
    border: "border-[var(--pt-metric-amber-border)]",
    accent: "var(--pt-metric-amber-border)",
  },
  red: {
    bg: "bg-[var(--pt-metric-red-bg)]",
    border: "border-[var(--pt-metric-red-border)]",
    accent: "var(--pt-metric-red-border)",
  },
  blue: {
    bg: "bg-[var(--pt-metric-blue-bg)]",
    border: "border-[var(--pt-metric-blue-border)]",
    accent: "var(--pt-metric-blue-border)",
  },
  green: {
    bg: "bg-[var(--pt-metric-green-bg)]",
    border: "border-[var(--pt-metric-green-border)]",
    accent: "var(--pt-metric-green-border)",
  },
  default: {
    bg: "bg-[var(--pt-surface)]",
    border: "border-[var(--pt-border)]",
    accent: "var(--pt-accent)",
  },
};

function MetricCard({
  title,
  value,
  subtitle,
  showViewAll = false,
  viewAllLink = "#",
  onViewAll,
  tone = "default",
  iconSrc,
  index = 0,
  footerContent,
}: MetricCardProps) {
  const { bg, border, accent } = TONE_STYLES[tone];

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: [0.25, 0.1, 0.25, 1],
        delay: index * 0.1,
      },
    },
    hover: {
      y: -4,
      scale: 1.02,
      boxShadow:
        "0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.08)",
      transition: { duration: 0.2, ease: "easeOut" },
    },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className={`flex h-full cursor-default flex-col justify-between rounded-xl border-2 p-4 sm:p-5 ${border} ${bg}`}
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="relative h-5 w-5 shrink-0">
            <Image
              src={iconSrc}
              alt={title}
              fill
              className="object-contain opacity-90 [html[data-theme=dark]_&]:brightness-150 [html[data-theme=dark]_&]:contrast-125"
            />
          </div>
          <h3 className="text-xs font-semibold text-[var(--pt-text)] sm:text-sm">
            {title}
          </h3>
        </div>
        {subtitle && (
          <p className="text-[10px] font-medium leading-tight text-[var(--pt-muted)] sm:text-xs">
            {subtitle}
          </p>
        )}
      </div>

      <div className="mt-auto space-y-1 pt-3 sm:pt-4">
        <div className="text-2xl font-bold tracking-tight text-[var(--pt-text)] sm:text-3xl">
          {value}
        </div>
        <div className="flex flex-col gap-1">
          {footerContent}
          {showViewAll &&
            (onViewAll ? (
              <button
                type="button"
                onClick={onViewAll}
                className="inline-flex w-fit items-center gap-1 text-[11px] font-bold transition-all hover:gap-1.5 sm:text-xs"
                style={{ color: accent }}
              >
                View all
                <ArrowRight size={12} />
              </button>
            ) : (
              <ViewAllButton href={viewAllLink} customColor={accent} />
            ))}
        </div>
      </div>
    </motion.div>
  );
}

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

/** Read an org id off any record, whatever the API calls it */
const getOrgId = (item: any): string => {
  const id =
    item?.organizationId ??
    item?.organisationId ??
    item?.orgId ??
    item?.organization?.id ??
    "";
  return id ? String(id) : "";
};

export default function OverviewSection() {
  const {
    users,
    tasks,
    projects,
    changeRequests = [],
    isLoading,
  } = useDashboardData();
  const { realUser, isLoading: userLoading } = useUser();

  // The logged-in user's organisation
  const organizationId =
    realUser?.organizationId || Cookies.get("organizationId") || "";

  const [activeCategory, setActiveCategory] =
    useState<TaskOverviewCategory | null>(null);

  const [analyticsCompletion, setAnalyticsCompletion] = useState<{
    completionRate: number;
    totalCompleted: number;
    totalTasks: number;
  } | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  useEffect(() => {
    // Wait until we know which organisation we're loading stats for
    if (userLoading) return;
    if (!organizationId) {
      setAnalyticsCompletion(null);
      setAnalyticsLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setAnalyticsLoading(true);
      setAnalyticsCompletion(null); // never show a previous org's numbers

      const res = await getCompletionRates({
        organizationId,
        taskType: "PROJECT",
        groupBy: "month",
        topLimit: 10,
      });

      if (cancelled) return;

      if (res.success && res.data) {
        setAnalyticsCompletion({
          completionRate: res.data.overview.completionRate,
          totalCompleted: res.data.overview.totalCompleted,
          totalTasks: res.data.overview.totalTasks,
        });
      } else {
        setAnalyticsCompletion(null);
      }

      setAnalyticsLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [organizationId, userLoading]);

  const metrics = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];

    // ---- Scope every dataset to the logged-in user's organisation ----
    // Records that carry no org id are assumed to be already scoped by the API.
    const inOrg = (item: any) => {
      const id = getOrgId(item);
      return !organizationId || !id || id === organizationId;
    };

    const orgUsers = users.filter(inOrg);
    const orgProjects = projects.filter(inOrg);

    // Projects that explicitly belong to a different org
    const foreignProjectIds = new Set(
      projects
        .filter((p: any) => !inOrg(p))
        .map((p: any) => String(p.id ?? p.projectId)),
    );

    const orgTasks = tasks.filter((t: any) => {
      if (!inOrg(t)) return false;
      if (t.projectId && foreignProjectIds.has(String(t.projectId)))
        return false;
      return true;
    });

    const projectTasks = orgTasks.filter(
      (t: any) => (t.taskType || "").toUpperCase() === "PROJECT",
    );

    const todayTasks = projectTasks.filter((t: any) => {
      const deadline = t.dueDate || t.endDate || t.deadline;
      const status = (t.taskStatus || t.status || "").toUpperCase();
      return (
        deadline?.startsWith(todayStr) &&
        status !== "COMPLETED" &&
        status !== "DONE"
      );
    });

    const inProgressTasks = projectTasks.filter(
      (t: any) =>
        (t.taskStatus || t.status || "").toUpperCase() === "IN_PROGRESS",
    );

    const doneTasks = projectTasks.filter((t: any) => {
      const status = (t.taskStatus || t.status || "").toUpperCase();
      return status === "COMPLETED" || status === "DONE";
    });

    const overdueTasks = projectTasks.filter((t: any) => {
      const deadline = t.dueDate || t.endDate || t.deadline;
      const status = (t.taskStatus || t.status || "").toUpperCase();
      if (status === "COMPLETED" || status === "DONE" || !deadline)
        return false;
      return (
        new Date(deadline).getTime() < Date.now() &&
        !deadline.startsWith(todayStr)
      );
    });

    const leadsCount = orgUsers.filter((u: any) => {
      const type = (u.userType || "").replace(/_/g, "").toUpperCase();
      return type === "TEAMLEAD";
    }).length;

    const staffOnlyCount = orgUsers.filter((u: any) => {
      const type = (u.userType || "").replace(/_/g, "").toUpperCase();
      return type === "MANAGEMENTSTAFF";
    }).length;

    const internCount = orgUsers.filter((u: any) => {
      const type = (u.userType || "").replace(/_/g, "").toUpperCase();
      return type === "INTERN";
    }).length;

    const crs = (Array.isArray(changeRequests) ? changeRequests : []).filter(
      inOrg,
    );

    const completionRate = analyticsCompletion
      ? analyticsCompletion.completionRate
      : projectTasks.length > 0
        ? Math.round((doneTasks.length / projectTasks.length) * 100)
        : 0;

    const completedCount = analyticsCompletion
      ? analyticsCompletion.totalCompleted
      : doneTasks.length;

    return {
      dueToday: todayTasks.length,
      overdue: overdueTasks.length,
      inProgress: inProgressTasks.length,
      completedCount,
      completionRate,
      teamLeads: leadsCount,
      staffCount: leadsCount + staffOnlyCount,
      internCount,
      totalWorkforce: orgUsers.length,
      activeProjects: orgProjects.length,
      projectCountForToday: new Set(
        todayTasks.map((t: any) => t.projectId).filter(Boolean),
      ).size,
      projectCountForProgress: new Set(
        inProgressTasks.map((t: any) => t.projectId).filter(Boolean),
      ).size,
      changeRequestsTotal: crs.length,
    };
  }, [
    users,
    tasks,
    projects,
    changeRequests,
    analyticsCompletion,
    organizationId,
  ]);

  if (isLoading || userLoading) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)]">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-accent)]" />
      </div>
    );
  }

  return (
    <motion.div initial="hidden" animate="visible" className="w-full">
      <Card
        width="w-full"
        padding="p-4 md:p-6"
        borderRadius="rounded-[16px]"
        className="flex w-full flex-col gap-6 shadow-sm"
      >
        <div className="flex w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-lg font-bold text-[var(--pt-text)] md:text-[20px]">
            Overview
          </h2>
        </div>

        <div className="grid w-full grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4 xl:gap-8 2xl:gap-10">
          <MetricCard
            title="Tasks Due Today"
            value={pad2(metrics.dueToday)}
            subtitle={`Across ${metrics.projectCountForToday} ongoing Projects`}
            iconSrc="/Clock-Circle.svg"
            tone="amber"
            showViewAll
            onViewAll={() => setActiveCategory("dueToday")}
            index={0}
          />
          <MetricCard
            title="Overdue Tasks"
            value={pad2(metrics.overdue)}
            subtitle="Immediate attention needed"
            iconSrc="/Danger Triangle.svg"
            tone="red"
            showViewAll
            onViewAll={() => setActiveCategory("overdue")}
            index={1}
          />
          <MetricCard
            title="Tasks In Progress"
            value={pad2(metrics.inProgress)}
            subtitle={`Across ${metrics.projectCountForProgress} ongoing Projects`}
            iconSrc="/Calendar13.svg"
            tone="blue"
            showViewAll
            onViewAll={() => setActiveCategory("inProgress")}
            index={2}
          />
          <MetricCard
            title="Tasks Completion"
            value={`${metrics.completionRate}%`}
            subtitle="This month across teams"
            iconSrc="/Calendar Mark-3.svg"
            tone="green"
            index={3}
            footerContent={
              <p
                className="text-[11px] font-bold sm:text-[12px]"
                style={{ color: "var(--pt-metric-green-border)" }}
              >
                {analyticsLoading ? (
                  <span className="inline-flex items-center gap-1">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Loading…
                  </span>
                ) : (
                  <>
                    <span className="mr-1">{metrics.completedCount}</span>
                    tasks completed
                  </>
                )}
              </p>
            }
          />
        </div>

        <div className="grid w-full grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4 xl:gap-8 2xl:gap-10">
          <MetricCard
            title="Team Leads"
            value={pad2(metrics.teamLeads)}
            subtitle="Across all departments"
            iconSrc="/Calendar13.svg"
            tone="blue"
            showViewAll
            viewAllLink="/dashboard/teamleads"
            index={4}
          />
          <MetricCard
            title="Total Workforce"
            value={pad2(metrics.totalWorkforce)}
            subtitle={`${metrics.staffCount} Staff, ${metrics.internCount} Interns`}
            iconSrc="/Members.svg"
            tone="blue"
            showViewAll
            viewAllLink="/dashboard/teamleads"
            index={5}
          />
          <MetricCard
            title="All Projects"
            value={pad2(metrics.activeProjects)}
            subtitle="Cross departmental"
            iconSrc="/Calendar Mark-3.svg"
            tone="green"
            showViewAll
            viewAllLink="/dashboard/project"
            index={6}
          />
          <MetricCard
            title="Change Requests"
            value={pad2(metrics.changeRequestsTotal)}
            subtitle="Organisation change requests"
            iconSrc="/Calendar13.svg"
            tone="blue"
            showViewAll
            viewAllLink={CHANGE_REQUEST_HREF}
            index={7}
          />
        </div>
      </Card>

      <TasksModal
        isOpen={!!activeCategory}
        onClose={() => setActiveCategory(null)}
        category={activeCategory}
      />
    </motion.div>
  );
}