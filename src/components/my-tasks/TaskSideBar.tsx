import React from "react";
import Image from "next/image";
import Link from "next/link";

interface SidebarProps {
  tasksCreated: number;
  overdueTasks: number;
  completedTasks: number;
  progressPercentage: number;
}

export default function Sidebar({
  tasksCreated,
  overdueTasks,
  completedTasks,
  progressPercentage,
}: SidebarProps) {
  return (
    <aside className="h-full border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-8 lg:border-l">
      <h2 className="mb-10 text-xl font-bold text-[var(--pt-text)]">
        Progress Summary
      </h2>

      <div className="space-y-8">
        <div className="space-y-5">
          <StatRow
            icon="/Document Text.svg"
            label="Tasks Created"
            value={tasksCreated}
            valueClass="text-[var(--pt-text)]"
          />
          <StatRow
            icon="/Check Square.svg"
            label="Tasks Completed"
            value={completedTasks}
            valueClass="text-[var(--pt-accent)]"
          />
          <StatRow
            icon="/Alarm.svg"
            label="Task Overdue"
            value={overdueTasks}
            valueClass="text-red-500 dark:text-red-400"
          />
        </div>

        <div className="border-t border-[var(--pt-border)] pt-6">
          <div className="mb-3 flex items-end justify-between">
            <span className="text-sm font-bold text-[var(--pt-text)]">
              Overall Progress
            </span>
            <span className="text-sm font-extrabold text-[var(--pt-accent)]">
              {progressPercentage}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[var(--pt-border)]">
            <div
              className="h-2.5 rounded-full bg-[var(--pt-accent)] transition-all duration-700"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        <div id="analytics">
          <Link href="/dashboard/reports" className="block w-full">
            <button
              type="button"
              className="group flex w-full items-center justify-between rounded-2xl bg-[var(--pt-surface)] p-4 text-sm font-bold text-[var(--pt-text)] transition-all hover:bg-[var(--pt-border)]"
            >
              View Detailed Analytics
              <Image
                src="/Vector-2.svg"
                alt="go"
                width={14}
                height={14}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>
          </Link>
        </div>
      </div>
    </aside>
  );
}

function StatRow({
  icon,
  label,
  value,
  valueClass,
}: {
  icon: string;
  label: string;
  value: number;
  valueClass: string;
}) {
  return (
    <div className="group flex cursor-default items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-[var(--pt-surface)] p-2 transition-colors group-hover:bg-[var(--pt-accent-soft)]">
          <Image src={icon} alt="stat" width={18} height={18} />
        </div>
        <span className="text-sm font-bold text-[var(--pt-muted)]">{label}</span>
      </div>
      <span className={`text-lg font-black ${valueClass}`}>{value}</span>
    </div>
  );
}