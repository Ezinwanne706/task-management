'use client';

import React, { useEffect, useState } from 'react';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { Loader2 } from 'lucide-react';

type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface Lead {
  id: number | string;
  name: string;
  role: string;
  members: number;
  activeProjects: number;
  projectsOverdue: number;
  completionRate: string;
  email: string;
  phone: string;
  state: string;
  country: string;
  teamMembers: { name: string; role: string }[];
  onTimeDelivery: string;
  efficiencyRate: string;
}

interface PerformanceProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;
}

const Performance: React.FC<PerformanceProps> = ({ lead, onClose, setCurrentView }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    onTime: '0%',
    completion: '0%',
    efficiency: '0%',
  });

  useEffect(() => {
    const calculateMetrics = async () => {
      if (!lead.id) return;

      setLoading(true);
      try {
        const response = await getTasksAction({
          assigneeId: lead.id.toString(),
          pageSize: 100,
        });

        if (response.success && response.data) {
          const tasks = response.data;

          if (!Array.isArray(tasks) || tasks.length === 0) {
            setStats({ onTime: '0%', completion: '0%', efficiency: '0%' });
            return;
          }

          // 1. Completion Rate
          const doneTasks = tasks.filter((t: any) => {
            const status = (t.taskStatus || t.status || '').toUpperCase();
            return status === 'DONE' || status === 'COMPLETED';
          });
          const completionPct = (doneTasks.length / tasks.length) * 100;

          // 2. On-Time Delivery
          const onTimeTasks = doneTasks.filter((t: any) => {
            const deadline = t.dueDate || t.endDate || t.due_date;
            if (!deadline) return true;

            const due = new Date(deadline).getTime();
            const completedAt =
              t.completedAt || t.modifiedAt || t.updatedAt || t.createdAt;
            const completed = new Date(completedAt).getTime();

            return completed <= due;
          });

          const onTimePct =
            doneTasks.length > 0
              ? (onTimeTasks.length / doneTasks.length) * 100
              : 0;

          // 3. Efficiency Rate (Tasks not overdue)
          const nonOverdueCount = tasks.filter((t: any) => {
            const status = (t.taskStatus || t.status || '').toUpperCase();
            if (status === 'DONE' || status === 'COMPLETED') return true;

            const deadline = t.dueDate || t.endDate || t.due_date;
            if (!deadline) return true;
            return new Date(deadline).getTime() > Date.now();
          }).length;

          const efficiencyPct = (nonOverdueCount / tasks.length) * 100;

          setStats({
            onTime: `${Math.round(onTimePct)}%`,
            completion: `${Math.round(completionPct)}%`,
            efficiency: `${Math.round(efficiencyPct)}%`,
          });
        }
      } catch (error) {
        console.error('Performance calculation error:', error);
      } finally {
        setLoading(false);
      }
    };

    calculateMetrics();
  }, [lead.id]);

  const renderProgressBar = (label: string, percentage: string) => {
    const percentValue = parseInt(percentage.replace('%', ''), 10) || 0;
    return (
      <div className="mb-4 border-b border-[var(--pt-border)] pb-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="font-medium text-[var(--pt-text)]">{label}</p>
          <p className="font-medium text-[var(--pt-text)]">{percentage}</p>
        </div>
        <div className="h-4 w-full overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
          <div
            className="h-full bg-[var(--pt-accent)] transition-all duration-1000 ease-out"
            style={{ width: `${percentValue}%` }}
          />
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2
          className="mb-4 animate-spin text-[var(--pt-accent)]"
          size={30}
        />
        <p className="text-xs font-bold uppercase tracking-tighter text-[var(--pt-muted)]">
          Syncing metrics...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <h2 className="mb-6 text-xl font-semibold text-[var(--pt-text)]">
        Performance Metrics
      </h2>
      <div className="space-y-0">
        <div>{renderProgressBar('On-time Delivery', stats.onTime)}</div>
        <div>{renderProgressBar('Completion Rate', stats.completion)}</div>
        <div>{renderProgressBar('Efficiency Rate', stats.efficiency)}</div>
      </div>
    </div>
  );
};

export default Performance;