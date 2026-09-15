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
    efficiency: '0%'
  });

  useEffect(() => {
    const calculateMetrics = async () => {
      if (!lead.id) return;
      
      setLoading(true);
      try {
        console.log("Fetching tasks for ID:", lead.id);
        
        const response = await getTasksAction({ 
          assigneeId: lead.id.toString(),
          pageSize: 100 
        });

        if (response.success && response.data) {
          const tasks = response.data;
          console.log("Tasks found from API:", tasks);

          if (!Array.isArray(tasks) || tasks.length === 0) {
            setStats({ onTime: '0%', completion: '0%', efficiency: '0%' });
            return;
          }

          // 1. Completion Rate
          // Mapping based on common API keys: status, taskStatus, or state
          const doneTasks = tasks.filter((t: any) => {
            const status = (t.taskStatus || t.status || "").toUpperCase();
            return status === 'DONE' || status === 'COMPLETED';
          });
          const completionPct = (doneTasks.length / tasks.length) * 100;

          // 2. On-Time Delivery
          const onTimeTasks = doneTasks.filter((t: any) => {
            // Check for common date keys
            const deadline = t.dueDate || t.endDate || t.due_date;
            if (!deadline) return true; 

            const due = new Date(deadline).getTime();
            // Use completion date or last modification date
            const completedAt = t.completedAt || t.modifiedAt || t.updatedAt || t.createdAt;
            const completed = new Date(completedAt).getTime();
            
            return completed <= due;
          });
          
          const onTimePct = doneTasks.length > 0 ? (onTimeTasks.length / doneTasks.length) * 100 : 0;

          // 3. Efficiency Rate (Tasks not overdue)
          const nonOverdueCount = tasks.filter((t: any) => {
            const status = (t.taskStatus || t.status || "").toUpperCase();
            if (status === 'DONE' || status === 'COMPLETED') return true;
            
            const deadline = t.dueDate || t.endDate || t.due_date;
            if (!deadline) return true;
            return new Date(deadline).getTime() > Date.now();
          }).length;
          
          const efficiencyPct = (nonOverdueCount / tasks.length) * 100;

          setStats({
            onTime: `${Math.round(onTimePct)}%`,
            completion: `${Math.round(completionPct)}%`,
            efficiency: `${Math.round(efficiencyPct)}%`
          });
        }
      } catch (error) {
        console.error("Performance calculation error:", error);
      } finally {
        setLoading(false);
      }
    };

    calculateMetrics();
  }, [lead.id]);

  const renderProgressBar = (label: string, percentage: string) => {
    const percentValue = parseInt(percentage.replace('%', ''), 10) || 0; 
    return (
      <div className="mb-4 pb-4 border-b border-gray-300">  
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-800 font-medium">{label}</p>
          <p className="text-gray-800 font-medium">{percentage}</p>  
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div
            className="bg-blue-500 h-full transition-all duration-1000 ease-out"
            style={{ width: `${percentValue}%` }}
          ></div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-blue-500 mb-4" size={30} />
        <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Syncing metrics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <h2 className="text-xl font-semibold mb-6 text-gray-900">Performance Metrics</h2>
      <div className="space-y-0">  
        <div>
          {renderProgressBar('On-time Delivery', stats.onTime)}
        </div>
        <div>
          {renderProgressBar('Completion Rate', stats.completion)}
        </div>
        <div>
          {renderProgressBar('Efficiency Rate', stats.efficiency)}
        </div>
      </div>
    </div>
  );
};

export default Performance;