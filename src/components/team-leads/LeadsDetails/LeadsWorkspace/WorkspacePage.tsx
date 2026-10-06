"use client";

import React, { useState, useEffect, JSX } from "react";
import {
  ChevronDown,
  ChevronRight,
  Calendar,
  Flag,
  Loader2,
  Folder,
  Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { getUsersAction } from "@/actions/users/getAllUsers";
import CustomTable, { Column } from "@/components/common/CustomTable2";
import { StatusBadge, PriorityBadge } from "@/components/common/StatusBadge";

interface Task {
  id: string;
  title: string;
  taskStatus: "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
  taskPriority: "LOW" | "MID" | "HIGH";
  deadline: string;
}

const WorkspaceProgressBar: React.FC<{
  label: string;
  countText: string;
  progress: number;
  isExpandable?: boolean;
  isExpanded?: boolean;
  onToggle?: () => void;
}> = ({ label, countText, progress, isExpandable, isExpanded, onToggle }) => {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[14px] font-medium text-[var(--pt-text)]">
          {label}
        </h2>
        <span className="text-[14px] font-bold text-green-600">
          {progress || 0}%
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="h-full rounded-full bg-[var(--pt-accent)]"
        />
      </div>
      <div
        className={`mt-2 flex items-center justify-between ${
          isExpandable ? "cursor-pointer" : ""
        }`}
        onClick={() => isExpandable && onToggle?.()}
      >
        <p className="text-[13px] text-[var(--pt-muted)]">{countText}</p>
        {isExpandable && (
          <ChevronDown
            size={18}
            className={`text-[var(--pt-muted)] transition-transform duration-200 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        )}
      </div>
    </div>
  );
};

const WorkspacePage: React.FC<{
  project: any;
  leadId: string;
  expanded: boolean;
  onToggle: () => void;
}> = ({ project, leadId, expanded, onToggle }) => {
  const [personalTasks, setPersonalTasks] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showTaskTable, setShowTaskTable] = useState(true);

  const [personalStats, setPersonalStats] = useState({
    completed: 0,
    total: 0,
    progress: 0,
  });
  const [overallStats, setOverallStats] = useState({
    completed: 0,
    total: 0,
    progress: 0,
  });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "TBD";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  useEffect(() => {
    if (expanded) fetchWorkspaceData();
  }, [expanded, leadId, project.id]);

  const fetchWorkspaceData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, deptRes, userRes] = await Promise.all([
        getTasksAction({
          projectId: project.id,
          assigneeId: leadId,
          pageSize: 100,
        }),
        getTasksAction({ projectId: project.id, pageSize: 100 }),
        getDepartmentsAction({ pageSize: 100 }),
        getUsersAction({ pageSize: 100 }),
      ]);

      if (deptRes?.success) setDepartments(deptRes.data || []);
      if (userRes?.success) setUsers(userRes.data || []);

      if (pRes?.success) {
        const tasks = pRes.data || [];
        setPersonalTasks(tasks);
        const done = tasks.filter((t: any) =>
          ["DONE", "COMPLETED"].includes(t.taskStatus?.toUpperCase()),
        ).length;
        setPersonalStats({
          completed: done,
          total: tasks.length,
          progress:
            tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0,
        });
      }

      if (oRes?.success) {
        const tasks = oRes.data || [];
        const done = tasks.filter((t: any) =>
          ["DONE", "COMPLETED"].includes(t.taskStatus?.toUpperCase()),
        ).length;
        setOverallStats({
          completed: done,
          total: tasks.length,
          progress:
            tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getDeptNameFromUser = (memberId: string) => {
    if (!memberId) return "General";
    const userInDb = users.find(
      (u) => u.id === memberId || u.userId === memberId,
    );

    if (userInDb && userInDb.departmentId) {
      const targetDeptId = userInDb.departmentId;
      const dept = departments.find(
        (d) =>
          String(d.id) === String(targetDeptId) ||
          String(d.departmentId) === String(targetDeptId),
      );

      if (dept) return dept.name || dept.departmentName;
    }
    return "General";
  };

  const getPriorityTheme = (priority: string) => {
    const p = (priority || "LOW").toUpperCase();
    if (p === "HIGH")
      return {
        bg: "bg-[#FEF3F2]",
        text: "text-[#B42318]",
        border: "border-[#FECDCA]",
        icon: "text-[#D92D20]",
      };
    if (p === "MEDIUM" || p === "MID")
      return {
        bg: "bg-[#FFFAEB]",
        text: "text-[#B54708]",
        border: "border-[#FEDF89]",
        icon: "text-[#F79009]",
      };
    return {
      bg: "bg-[#ECFDF3]",
      text: "text-[#027A48]",
      border: "border-[#ABEFC6]",
      icon: "text-[#12B76A]",
    };
  };

  const projectTheme = getPriorityTheme(project.projectPriority);

  const taskColumns: Column<any>[] = [
    {
      key: "title",
      header: "Task Title",
      render: (_value: unknown, task: any): JSX.Element => (
        <span className="text-[14px] text-[var(--pt-text)]">{task.title}</span>
      ),
    },
    {
      key: "taskStatus",
      header: "Status",
      render: (_value: unknown, task: any): JSX.Element => {
        const statusMap: Record<
          string,
          "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE"
        > = {
          "to-do": "TO_DO",
          TO_DO: "TO_DO",
          TODO: "TO_DO",
          "in-progress": "IN_PROGRESS",
          IN_PROGRESS: "IN_PROGRESS",
          inprogress: "IN_PROGRESS",
          completed: "COMPLETED",
          COMPLETED: "COMPLETED",
          done: "COMPLETED",
          DONE: "COMPLETED",
          overdue: "OVERDUE",
          OVERDUE: "OVERDUE",
        };

        const rawStatus = (task.taskStatus || "TO_DO")
          .toString()
          .toLowerCase()
          .replace("_", "-");
        const statusStr =
          statusMap[rawStatus] ||
          statusMap[(task.taskStatus || "TO_DO").toString().toUpperCase()] ||
          ("TO_DO" as "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE");
        return <StatusBadge status={statusStr} />;
      },
    },
    {
      key: "taskPriority",
      header: "Priority",
      render: (_value: unknown, task: any): JSX.Element => {
        const priorityMap: Record<string, "LOW" | "MID" | "HIGH"> = {
          low: "LOW",
          LOW: "LOW",
          mid: "MID",
          MID: "MID",
          medium: "MID",
          MEDIUM: "MID",
          high: "HIGH",
          HIGH: "HIGH",
          critical: "HIGH",
          CRITICAL: "HIGH",
        };

        const rawPriority = (task.taskPriority || "LOW").toString();
        const priorityStr =
          priorityMap[rawPriority] || ("LOW" as "LOW" | "MID" | "HIGH");
        return <PriorityBadge priority={priorityStr} />;
      },
    },
    {
      key: "deadline",
      header: "Deadline",
      render: (_value: unknown, task: any): JSX.Element => {
        const isHighPriority =
          (task.taskPriority || "").toString().toUpperCase() === "HIGH" ||
          (task.taskPriority || "").toString().toUpperCase() === "CRITICAL";
        return (
          <span className="flex items-center gap-2 text-[var(--pt-muted)]">
            {formatDate(task.deadline)}
            {isHighPriority && <Clock size={14} className="text-red-500" />}
          </span>
        );
      },
    },
  ];

  return (
    <div className="mb-4 overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm">
      <div
        className="flex cursor-pointer items-center justify-between bg-[var(--pt-surface-hover)] p-2 transition-all"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div className="text-[var(--pt-muted)]">
            {expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
          </div>
          <div className="relative">
            <div className="absolute bottom-0 left-0 top-0 w-1 rounded-full bg-[var(--pt-accent)]" />
            <div className="flex items-center gap-3 pl-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg">
                <Folder size={30} className="text-[#FDB022]" fill="#FDB022" />
              </div>
              <div>
                <h3 className="text-[16px] font-semibold capitalize text-[var(--pt-text)]">
                  {project?.title || "Project"}
                </h3>
                <p className="line-clamp-1 text-[13px] text-[var(--pt-muted)]">
                  {project?.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-medium ${projectTheme.bg} ${projectTheme.text} ${projectTheme.border}`}
        >
          <Flag size={14} className={projectTheme.icon} fill="currentColor" />
          <span className="capitalize">
            {project.projectPriority || "Low"} Priority
          </span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="border-t border-[var(--pt-border)] px-6 pb-6 pt-2">
              <div className="mb-8 mt-6">
                <p className="mb-4 text-[14px] font-medium text-[var(--pt-muted)]">
                  Team Members
                </p>
                <div className="flex flex-wrap gap-4">
                  {project.members?.map((member: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex w-full max-w-60 items-center gap-3 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-3"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--pt-surface-hover)] text-xs font-bold text-[var(--pt-muted)]">
                        {member.firstName?.[0] || member.name?.[0]}
                        {member.lastName?.[0] || ""}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[var(--pt-text)]">
                          {member.name ||
                            `${member.firstName} ${member.lastName}`}
                        </p>
                        <p className="truncate text-[12px] text-[var(--pt-muted)]">
                          {getDeptNameFromUser(member.id || member.userId)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-8 rounded-2xl border border-[var(--pt-border)] p-6">
                <WorkspaceProgressBar
                  label="Personal Progress"
                  countText={`${personalStats.completed} of ${personalStats.total} tasks completed`}
                  progress={personalStats.progress}
                  isExpandable={true}
                  isExpanded={showTaskTable}
                  onToggle={() => setShowTaskTable(!showTaskTable)}
                />

                <AnimatePresence>
                  {showTaskTable && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-6 overflow-hidden"
                    >
                      <CustomTable<any>
                        data={personalTasks}
                        columns={taskColumns}
                        rowKey={(task: any): string => task.id}
                        loading={loading}
                        emptyMessage="No Tasks Assigned"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mb-6 rounded-2xl border border-[var(--pt-border)] p-6">
                <WorkspaceProgressBar
                  label="Project Progress (Overall)"
                  countText={`${overallStats.completed} of ${overallStats.total} tasks completed across all collaborators`}
                  progress={overallStats.progress}
                />
              </div>

              <div className="flex items-center justify-between pt-4 text-[13px] text-[var(--pt-muted)]">
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-[var(--pt-muted)]" />
                  <span>Start Date – {formatDate(project.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-[var(--pt-muted)]" />
                  <span>Deadline – {formatDate(project.deadline)}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WorkspacePage;
