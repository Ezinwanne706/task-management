"use client";

import { Calendar, Bell, Flag, ClipboardList } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Project } from "@/context/ProjectContext";
import { ApprovalStatusBadge } from "@/components/common/StatusBadge";

interface ProjectCardProps {
  project: Project;
  userDirectory?: Record<string, string>;
}

const ProjectCard = ({ project, userDirectory = {} }: ProjectCardProps) => {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  if (!project) return null;

  const {
    title,
    projectPriority,
    progress,
    slug,
    members = [],
    tasks,
    deadline,
    description,
    approvalStatus,
  } = project;

  const normalizedPriority = projectPriority
    ? projectPriority.charAt(0).toUpperCase() +
      projectPriority.slice(1).toLowerCase()
    : "Low";

  const getApprovalStatusStyles = (
    status: string,
  ): "PENDING" | "APPROVED" | "DECLINED" => {
    const normalized = status?.toUpperCase() || "PENDING";
    switch (normalized) {
      case "APPROVED":
        return "APPROVED";
      case "PENDING":
        return "PENDING";
      case "DECLINED":
        return "DECLINED";
      default:
        return "PENDING";
    }
  };

  /**
   * Priority badges keep semantic colours across themes so users
   * instantly recognise HIGH / MID / LOW.
   */
  const getPriorityStyles = (p: string) => {
    switch (p.toUpperCase()) {
      case "HIGH":
      case "DECLINED":
        return "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60";
      case "MEDIUM":
      case "MID":
      case "PENDING":
        return "bg-orange-50 text-orange-500 border-orange-100 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900/60";
      case "LOW":
      case "APPROVED":
      default:
        return "bg-green-50 text-green-600 border-green-100 dark:bg-green-950/40 dark:text-green-300 dark:border-green-900/60";
    }
  };

  const getProgressColor = (val: number) => {
    if (val < 30) return "#EF4444";
    if (val < 80) return "#D97706";
    return "#16A34A";
  };

  const getUserDisplayDetails = (memberObj: any) => {
    if (!memberObj) return { name: "Team Member", initials: "TM" };

    const userId = memberObj.userId || memberObj.id;
    const matchedName = userDirectory[userId];

    if (matchedName) {
      const parts = matchedName.split(" ");
      const initials =
        parts.length >= 2
          ? (parts[0][0] + parts[1][0]).toUpperCase()
          : matchedName[0].toUpperCase();
      return { name: matchedName, initials };
    }

    return { name: "Team Member", initials: "TM" };
  };

  return (
    <div
      className="flex h-full w-full cursor-pointer flex-col rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-5 shadow-sm transition-all duration-300 hover:shadow-md"
      onClick={() => router.push(`/dashboard/projects/${slug}`)}
    >
      {/* HEADER CONTAINER */}
      <div className="mb-3 flex flex-col gap-3">
        <div className="flex w-full items-center justify-between gap-2">
          <span
            className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize ${getPriorityStyles(normalizedPriority)}`}
          >
            <Flag size={10} fill="currentColor" />
            {normalizedPriority}
          </span>

          <div className="shrink-0">
            <ApprovalStatusBadge
              status={getApprovalStatusStyles(approvalStatus)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-hidden">
          <div className="shrink-0">
            <Image src="/folder.svg" alt="Folder" width={20} height={20} />
          </div>
          <h3
            className="truncate text-sm font-bold text-[var(--pt-text)]"
            title={title}
          >
            {title}
          </h3>
        </div>
      </div>

      {/* DESCRIPTION */}
      <p className="mb-5 line-clamp-2 min-h-[32px] text-[12px] leading-relaxed text-[var(--pt-muted)]">
        {description || "No description provided."}
      </p>

      {/* TASK STATS */}
      <div className="mb-2.5 flex items-center justify-between text-[var(--pt-muted)]">
        <div className="flex items-center gap-1.5">
          <ClipboardList size={14} />
          <span className="text-[11px] font-medium">
            {tasks?.completed || 0}/{tasks?.total || 0} Tasks
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <Bell size={14} />
            {tasks?.dueSoon > 0 && (
              <div className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full border border-[var(--pt-surface)] bg-red-500" />
            )}
          </div>
          <span className="text-[11px] font-medium">{tasks?.dueSoon || 0}</span>
        </div>
      </div>

      {/* PROGRESS BAR */}
      <div className="mb-5 flex items-center gap-2.5">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${isClient ? progress : 0}%`,
              backgroundColor: getProgressColor(progress),
              backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.3) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.3) 75%, transparent 75%, transparent)`,
              backgroundSize: "12px 12px",
            }}
          />
        </div>
        <span
          className="text-[11px] font-bold"
          style={{ color: getProgressColor(progress) }}
        >
          {progress}%
        </span>
      </div>

      {/* FOOTER: Members List & Date */}
      <div className="mt-auto flex items-center justify-between border-t border-[var(--pt-border)] pt-3">
        <div className="flex -space-x-2">
          {members.slice(0, 3).map((member, i) => {
            const { name, initials } = getUserDisplayDetails(member);
            return (
              <div
                key={member?.id || i}
                title={name}
                className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--pt-surface)] bg-[var(--pt-accent-soft)] text-[9px] font-bold text-[var(--pt-accent)] shadow-sm"
              >
                {initials}
              </div>
            );
          })}
          {members.length > 3 && (
            <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--pt-surface)] bg-[var(--pt-surface-hover)] text-[9px] font-bold text-[var(--pt-muted)]">
              +{members.length - 3}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--pt-muted)]">
          <Calendar size={13} />
          {deadline && !isNaN(Date.parse(deadline))
            ? new Date(deadline).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "2-digit",
                year: "2-digit",
              })
            : "N/A"}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
