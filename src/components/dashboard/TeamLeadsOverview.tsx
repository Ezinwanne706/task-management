"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import Card from "@/components/dashboard/Card";
import ViewAllButton from "@/components/dashboard/ViewAllButton";
import ViewMoreButton from "@/components/dashboard/ViewMoreButton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useDashboardData } from "./Dashboard";

const TeamLeadCard = ({
  name,
  role,
  dept,
  activeProjects,
  overdueTasks,
  completionRate,
  initials,
}: any) => {
  const isOverdue = overdueTasks > 0;
  const [width, setWidth] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => setWidth(completionRate), 100);
    return () => clearTimeout(timer);
  }, [completionRate]);

  return (
    <div className="group border-b border-[var(--pt-border)] py-6 last:border-0">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex gap-3">
          <Avatar className="h-11 w-11 shrink-0 border border-[var(--pt-border)] shadow-sm">
            <AvatarFallback className="bg-[var(--pt-accent-soft)] text-[12px] font-bold text-[var(--pt-accent)] uppercase">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <h3 className="text-[15px] leading-tight font-bold text-[var(--pt-text)]">
              {name}
            </h3>
            <p className="mt-1 text-[12px] text-[var(--pt-muted)] capitalize">
              {role}
            </p>
          </div>
        </div>
        <span className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3 py-1 text-[12px] font-medium text-[var(--pt-muted)] shadow-sm">
          {dept}
        </span>
      </div>

      <div className="mb-5 flex items-center gap-4 text-[13px] text-[var(--pt-muted)]">
        <div className="flex items-center gap-2 font-medium text-[#22C556]">
          <Image src="/ActivePro.svg" width={14} height={14} alt="" />
          {activeProjects} active projects
        </div>
        {isOverdue && (
          <>
            <span className="text-[var(--pt-border)]">|</span>
            <div className="flex items-center gap-2 font-bold text-[#DC2626]">
              <Image src="/Danger Triangle.svg" width={14} height={14} alt="" />
              {overdueTasks} overdue !
            </div>
          </>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-[13px]">
          <div className="flex items-center gap-2 text-[var(--pt-muted)]">
            <Image src="/Bolt.svg" width={14} height={14} alt="" />
            <span>Completion Rate</span>
          </div>
          <span
            className={`font-bold ${isOverdue ? "text-[#DC2626]" : "text-[#22C556]"}`}
          >
            {completionRate}%
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${width}%`,
              backgroundColor: isOverdue ? "#DC2626" : "#3B82F6",
              backgroundImage:
                "linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)",
              backgroundSize: "25px 25px",
            }}
          />
        </div>
      </div>
      <div className="mt-5">
        <ViewMoreButton href="/dashboard/teamleads" />
      </div>
    </div>
  );
};

export default function TeamLeadsOverview() {
  const { users, tasks, departments, roles, projectMembers, isLoading } =
    useDashboardData();

  const processedLeads = useMemo(() => {
    if (!users || users.length === 0) return [];

    return users.slice(0, 3).map((user: any) => {
      const userTasks = tasks.filter((t: any) => {
        const isAssigned = t.assignees?.some(
          (a: any) => String(a.userId || a.id) === String(user.id),
        );
        const isCreator = String(t.createdBy) === String(user.id);
        return isAssigned || isCreator;
      });

      const doneTasks = userTasks.filter((t: any) => {
        const status = (t.taskStatus || t.status || "").toUpperCase();
        return (
          status === "DONE" || status === "COMPLETED" || t.isCompleted === true
        );
      });

      const overdueCount = userTasks.filter((t: any) => {
        const status = (t.taskStatus || t.status || "").toUpperCase();
        const isDone =
          status === "DONE" || status === "COMPLETED" || t.isCompleted === true;
        const deadline = t.dueDate || t.endDate || t.deadline;
        if (isDone || !deadline) return false;
        return new Date(deadline).getTime() < Date.now();
      }).length;

      const membershipCount = projectMembers.filter(
        (m: any) => String(m.userId) === String(user.id),
      ).length;

      const dept = departments.find(
        (d: any) =>
          String(d.id || d.departmentId) === String(user.departmentId),
      );
      const role = roles.find((r: any) => String(r.id) === String(user.roleId));

      return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        roleName: role ? role.name.replace(/_/g, " ") : "Member",
        deptName: dept ? dept.name || dept.departmentName : "General",
        overdueTasks: overdueCount,
        completionRate:
          userTasks.length > 0
            ? Math.round((doneTasks.length / userTasks.length) * 100)
            : 0,
        activeProjects: membershipCount,
      };
    });
  }, [users, tasks, departments, roles, projectMembers]);

  const getInitials = (fName: string, lName: string) =>
    `${fName?.[0] || ""}${lName?.[0] || ""}`.toUpperCase();

  return (
    <Card padding="p-8" borderRadius="rounded-2xl" className="shadow-sm">
      <div className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-1.5">
            <Image src="/Calendar13.svg" width={24} height={24} alt="" />
          </div>
          <h2 className="text-[20px] font-bold text-[var(--pt-text)]">
            Team Overview
          </h2>
        </div>
        <ViewAllButton href="/dashboard/teamleads" />
      </div>

      <div className="flex min-h-[200px] flex-col">
        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-accent)]" />
          </div>
        ) : processedLeads.length === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-[var(--pt-muted)]">
            No team members found.
          </div>
        ) : (
          processedLeads.map((member: any) => (
            <TeamLeadCard
              key={member.id}
              name={`${member.firstName} ${member.lastName || ""}`}
              role={member.roleName}
              dept={member.deptName}
              initials={getInitials(member.firstName, member.lastName)}
              activeProjects={member.activeProjects}
              overdueTasks={member.overdueTasks}
              completionRate={member.completionRate}
            />
          ))
        )}
      </div>
    </Card>
  );
}
