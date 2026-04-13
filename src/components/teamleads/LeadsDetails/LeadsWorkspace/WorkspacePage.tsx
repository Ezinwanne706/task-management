'use client';

import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  Calendar, 
  AlarmClock, 
  Flag,
  Loader2,
  Folder
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { Task } from "@/utils/types";

// --- 1. Progress Bar Component ---
const WorkspaceProgressBar: React.FC<{
  label: string;
  countText: string;
  progress: number;
}> = ({ label, countText, progress }) => {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-end mb-3">
        <div>
          <h2 className='text-sm font-bold text-gray-800 tracking-tight'>{label}</h2>
          <p className='text-[11px] text-gray-400 font-bold uppercase tracking-wider'>{countText}</p>
        </div>
        <span className='text-sm font-black text-green-500'>{progress || 0}%</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-3.5 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="h-full rounded-full bg-blue-500" 
          style={{ 
            backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)`,
            backgroundSize: '15px 15px'
          }}
        ></motion.div>
      </div>
    </div>
  );
};

// --- 2. Main Workspace Component ---
const WorkspacePage: React.FC<{ project: any; leadId: string; expanded: boolean; onToggle: () => void }> = ({ project, leadId, expanded, onToggle }) => {
  const [personalTasks, setPersonalTasks] = useState<Task[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [personalStats, setPersonalStats] = useState({ completed: 0, total: 0, progress: 0 });
  const [overallStats, setOverallStats] = useState({ completed: 0, total: 0, progress: 0 });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'TBD';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  useEffect(() => {
    if (expanded) {
      fetchWorkspaceData();
    }
  }, [expanded, leadId, project.id]);

  const fetchWorkspaceData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, deptRes] = await Promise.all([
        getTasksAction({ projectId: project.id, assigneeId: leadId, pageSize: 100 }),
        getTasksAction({ projectId: project.id, pageSize: 100 }),
        getDepartmentsAction({}) 
      ]);

      if (deptRes?.success) setDepartments(deptRes.data || []);

      if (pRes?.success) {
        const tasks = pRes.data || [];
        setPersonalTasks(tasks);
        const done = tasks.filter((t: any) => ['DONE', 'COMPLETED'].includes(t.taskStatus?.toUpperCase())).length;
        setPersonalStats({ completed: done, total: tasks.length, progress: tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0 });
      }

      if (oRes?.success) {
        const tasks = oRes.data || [];
        const done = tasks.filter((t: any) => ['DONE', 'COMPLETED'].includes(t.taskStatus?.toUpperCase())).length;
        setOverallStats({ completed: done, total: tasks.length, progress: tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0 });
      }
    } catch (e) {
      console.error("Workspace Data Fetch Error:", e);
    } finally {
      setLoading(false);
    }
  };

  const getDeptName = (deptId: string | null) => {
    if (!deptId) return "General"; 
    const dept = departments.find(d => d.id === deptId || d.departmentId === deptId);
    return dept ? (dept.name || dept.departmentName) : "General";
  };

  const getStatusDisplay = (task: any) => {
    const isCompleted = ['DONE', 'COMPLETED'].includes(task.taskStatus?.toUpperCase());
    const isOverdue = !isCompleted && task.deadline && new Date(task.deadline) < new Date();

    if (isOverdue) {
      return { label: "OVERDUE", classes: "bg-red-50 text-red-600 border-red-100" };
    }

    switch (task.taskStatus?.toUpperCase()) {
      case 'DONE':
      case 'COMPLETED':
        return { label: 'COMPLETED', classes: 'bg-green-50 text-green-600 border-green-100' };
      case 'IN_PROGRESS':
        return { label: 'IN PROGRESS', classes: 'bg-blue-50 text-blue-600 border-blue-100' };
      default:
        return { label: 'TO DO', classes: 'bg-gray-50 text-gray-600 border-gray-100' };
    }
  };

  const getPriorityDisplay = (priority: string) => {
    const p = priority?.toUpperCase();
    switch (p) {
      case 'HIGH':
        return { color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100', label: 'HIGH' };
      case 'MEDIUM':
      case 'MID':
        return { color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', label: 'MID' };
      default:
        return { color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100', label: 'LOW' };
    }
  };

  // Resolve project priority styles for the header
  const projPriority = getPriorityDisplay(project.projectPriority || 'low');

  return (
    <div className="mb-4 bg-white border border-gray-100 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-6 flex items-center bg-gray-100 justify-between cursor-pointer transition-colors" onClick={onToggle}>
        <div className="flex items-center gap-4">
          <div className="text-gray-300">{expanded ? <ChevronDown size={22} /> : <ChevronRight size={22} />}</div>
          <div className="w-12 h-12 flex items-center justify-center">
             <Folder size={24} className="text-amber-500" fill="currentColor" />
          </div>
          <div>
            <h3 className="text-lg font-black text-gray-900 tracking-tight capitalize">{project?.title}</h3>
            <p className="text-sm text-gray-400 font-medium line-clamp-1">{project?.description}</p>
          </div>
        </div>
        
        {/* Project Priority Flag - Replacing the Status Badge */}
        <div className={`px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${projPriority.bg} ${projPriority.color} ${projPriority.border}`}>
           <Flag size={12} fill="currentColor" />
           <span>{projPriority.label} </span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }} 
            className="overflow-hidden border-t border-gray-50"
          >
            <div className="p-8 bg-white">
              {/* Team Members Section */}
              <div className="mb-10">
                <p className="text-[11px] font-bold text-gray-400 uppercase mb-5 tracking-[0.2em]">Team Leads</p>
                <div className="flex flex-wrap gap-4">
                  {project.members?.map((member: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 p-4 border border-gray-100 rounded-2xl bg-white shadow-sm min-w-[210px]">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold uppercase shadow-inner">
                        {(member.firstName?.[0] || member.name?.[0])}{(member.lastName?.[0] || "")}
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-800 leading-none">{member.name || `${member.firstName} ${member.lastName}`}</p>
                        <p className="text-[10px] text-gray-400 font-bold tracking-tight mt-1">
                          {getDeptName(member.departmentId)} 
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personal Progress Section */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm mb-8">
                <WorkspaceProgressBar 
                  label="Personal Progress"
                  countText={`${personalStats.completed} of ${personalStats.total} tasks completed`}
                  progress={personalStats.progress}
                />
              </div>

              {/* Task Table */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden mb-10 bg-white shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="p-5 font-bold text-gray-400 uppercase tracking-wider">Task Title</th>
                      <th className="p-5 font-bold text-gray-400 uppercase tracking-wider">Status</th>
                      <th className="p-5 font-bold text-gray-400 uppercase tracking-wider">Priority</th>
                      <th className="p-5 font-bold text-gray-400 uppercase tracking-wider">Deadline</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {loading ? (
                      <tr><td colSpan={4} className="p-12 text-center"><Loader2 className="animate-spin inline text-blue-500" /></td></tr>
                    ) : personalTasks.length === 0 ? (
                      <tr><td colSpan={4} className="p-10 text-center text-gray-400 font-bold uppercase">No tasks assigned</td></tr>
                    ) : personalTasks.map((task: any) => {
                      const status = getStatusDisplay(task);
                      const priority = getPriorityDisplay(task.taskPriority);
                      
                      return (
                        <tr key={task.id} className="hover:bg-gray-50/30 transition-colors">
                          <td className="p-5 font-bold text-gray-800">{task.title}</td>
                          <td className="p-5">
                            <span className={`px-3 py-1.5 rounded-lg font-black text-[10px] border uppercase tracking-tighter ${status.classes}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="p-5">
                              <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border font-black text-[10px] uppercase tracking-tighter ${priority.bg} ${priority.color} ${priority.border}`}>
                                  <Flag size={10} fill="currentColor" />
                                  <span>{priority.label}</span>
                              </div>
                          </td>
                          <td className="p-5 font-bold text-gray-400">{formatDate(task.deadline)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Overall Project Progress Section */}
              <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                <WorkspaceProgressBar 
                  label="Project Progress (Overall)"
                  countText={`${overallStats.completed} of ${overallStats.total} total project tasks completed`}
                  progress={overallStats.progress}
                />
              </div>

              {/* Start & End Dates Footer */}
              <div className="mt-10 pt-8 border-t border-gray-200 flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                <div className="flex items-center gap-2 text-blue-500/70">
                    <Calendar size={16} /> Start Date – {formatDate(project.createdAt)}
                </div>
                <div className="flex items-center gap-2 text-red-500/70">
                    <AlarmClock size={16} /> Deadline – {formatDate(project.deadline)}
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