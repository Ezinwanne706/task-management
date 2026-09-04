'use client';

import React, { useState, useEffect, JSX } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  Calendar, 
  Flag,
  Loader2,
  Folder,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getUsersAction } from '@/actions/users/getAllUsers';
import CustomTable, { Column } from '@/components/common/CustomTable2';
import { StatusBadge, PriorityBadge } from '@/components/common/StatusBadge';

// --- Task Interface ---
interface Task {
  id: string;
  title: string;
  taskStatus: 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
  taskPriority: 'LOW' | 'MID' | 'HIGH';
  deadline: string;
}

// --- 1. Progress Bar Component ---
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
      <div className="flex justify-between items-center mb-2">
        <h2 className='text-[14px] font-medium text-[#344054]'>{label}</h2>
        <span className='text-[14px] font-bold text-[#12B76A]'>{progress || 0}%</span>
      </div>
      <div className="w-full bg-[#F2F4F7] rounded-full h-2.5 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="h-full rounded-full bg-blue-400" 
        />
      </div>
      <div 
        className={`flex items-center justify-between mt-2 ${isExpandable ? 'cursor-pointer' : ''}`}
        onClick={() => isExpandable && onToggle?.()}
      >
        <p className='text-[13px] text-[#667085]'>{countText}</p>
        {isExpandable && (
          <ChevronDown 
            size={18} 
            className={`text-[#667085] transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
          />
        )}
      </div>
    </div>
  );
};

// --- 2. Main Workspace Component ---
const WorkspacePage: React.FC<{ project: any; leadId: string; expanded: boolean; onToggle: () => void }> = ({ project, leadId, expanded, onToggle }) => {
  const [personalTasks, setPersonalTasks] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]); 
  const [loading, setLoading] = useState(false);
  const [showTaskTable, setShowTaskTable] = useState(true); 
  
  const [personalStats, setPersonalStats] = useState({ completed: 0, total: 0, progress: 0 });
  const [overallStats, setOverallStats] = useState({ completed: 0, total: 0, progress: 0 });

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'TBD';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  useEffect(() => {
    if (expanded) fetchWorkspaceData();
  }, [expanded, leadId, project.id]);

  const fetchWorkspaceData = async () => {
    setLoading(true);
    try {
      const [pRes, oRes, deptRes, userRes] = await Promise.all([
        getTasksAction({ projectId: project.id, assigneeId: leadId, pageSize: 100 }),
        getTasksAction({ projectId: project.id, pageSize: 100 }),
        getDepartmentsAction({ pageSize: 100 }),
        getUsersAction({ pageSize: 100 }) 
      ]);

      if (deptRes?.success) setDepartments(deptRes.data || []);
      if (userRes?.success) setUsers(userRes.data || []);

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
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
  
  const getDeptNameFromUser = (memberId: string) => {
    if (!memberId) return "General";
    const userInDb = users.find(u => u.id === memberId || u.userId === memberId);
    
    if (userInDb && userInDb.departmentId) {
      const targetDeptId = userInDb.departmentId;
      const dept = departments.find(d => 
          String(d.id) === String(targetDeptId) || 
          String(d.departmentId) === String(targetDeptId)
      );

      if (dept) return dept.name || dept.departmentName;
    }
    return "General";
  };

  const getPriorityTheme = (priority: string) => {
    const p = (priority || 'LOW').toUpperCase();
    if (p === 'HIGH') return { bg: 'bg-[#FEF3F2]', text: 'text-[#B42318]', border: 'border-[#FECDCA]', icon: 'text-[#D92D20]' };
    if (p === 'MEDIUM' || p === 'MID') return { bg: 'bg-[#FFFAEB]', text: 'text-[#B54708]', border: 'border-[#FEDF89]', icon: 'text-[#F79009]' };
    return { bg: 'bg-[#ECFDF3]', text: 'text-[#027A48]', border: 'border-[#ABEFC6]', icon: 'text-[#12B76A]' };
  };

  const projectTheme = getPriorityTheme(project.projectPriority);

  // --- Define Columns for CustomTable ---
  const taskColumns: Column<any>[] = [
    {
      key: 'title',
      header: 'Task Title',
      render: (_value: unknown, task: any): JSX.Element => (
        <span className="text-[14px] text-[#344054]">{task.title}</span>
      ),
    },
    {
      key: 'taskStatus',
      header: 'Status',
      render: (_value: unknown, task: any): JSX.Element => {
        // Map various status formats to standard ones
        const statusMap: Record<string, 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE'> = {
          'to-do': 'TO_DO',
          'TO_DO': 'TO_DO',
          'TODO': 'TO_DO',
          'in-progress': 'IN_PROGRESS',
          'IN_PROGRESS': 'IN_PROGRESS',
          'inprogress': 'IN_PROGRESS',
          'completed': 'COMPLETED',
          'COMPLETED': 'COMPLETED',
          'done': 'COMPLETED',
          'DONE': 'COMPLETED',
          'overdue': 'OVERDUE',
          'OVERDUE': 'OVERDUE',
        };
        
        const rawStatus = (task.taskStatus || 'TO_DO').toString().toLowerCase().replace('_', '-');
        const statusStr = statusMap[rawStatus] || statusMap[(task.taskStatus || 'TO_DO').toString().toUpperCase()] || 'TO_DO' as 'TO_DO' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
        return <StatusBadge status={statusStr} />;
      },
    },
    {
      key: 'taskPriority',
      header: 'Priority',
      render: (_value: unknown, task: any): JSX.Element => {
        // Map various priority formats to standard ones
        const priorityMap: Record<string, 'LOW' | 'MID' | 'HIGH'> = {
          'low': 'LOW',
          'LOW': 'LOW',
          'mid': 'MID',
          'MID': 'MID',
          'medium': 'MID',
          'MEDIUM': 'MID',
          'high': 'HIGH',
          'HIGH': 'HIGH',
          'critical': 'HIGH',
          'CRITICAL': 'HIGH',
        };
        
        const rawPriority = (task.taskPriority || 'LOW').toString();
        const priorityStr = priorityMap[rawPriority] || 'LOW' as 'LOW' | 'MID' | 'HIGH';
        return <PriorityBadge priority={priorityStr} />;
      },
    },
    {
      key: 'deadline',
      header: 'Deadline',
      render: (_value: unknown, task: any): JSX.Element => {
        const isHighPriority = (task.taskPriority || '').toString().toUpperCase() === 'HIGH' || 
                              (task.taskPriority || '').toString().toUpperCase() === 'CRITICAL';
        return (
          <span className="flex items-center gap-2 text-[#667085]">
            {formatDate(task.deadline)}
            {isHighPriority && <Clock size={14} className="text-[#F04438]" />}
          </span>
        );
      },
    },
  ];

  return (
    <div className="mb-4 bg-white border border-[#EAECF0] rounded-xl overflow-hidden shadow-sm">
      <div className="p-2 flex items-center justify-between cursor-pointer bg-gray-50 transition-all" onClick={onToggle}>
        <div className="flex items-center gap-4 ">
          <div className="text-[#98A2B3]">{expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}</div>
          <div className="relative">
             <div className="w-1 absolute left-0 top-0 bottom-0 bg-[#D81D9D] rounded-full" />
             <div className="flex items-center gap-3 pl-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                    <Folder size={30} className="text-[#FDB022]" fill="#FDB022" />
                </div>
                <div>
                    <h3 className="text-[16px] font-semibold text-[#101828] capitalize">{project?.title || "Project"}</h3>
                    <p className="text-[13px] text-[#667085] line-clamp-1">{project?.description}</p>
                </div>
             </div>
          </div>
        </div>
        
        <div className={`px-3 py-1 rounded-full border text-[12px] font-medium flex items-center gap-2 ${projectTheme.bg} ${projectTheme.text} ${projectTheme.border}`}>
           <Flag size={14} className={projectTheme.icon} fill="currentColor" />
           <span className="capitalize">{project.projectPriority || 'Low'} Priority</span>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            <div className="px-6 pb-6 pt-2 border-t border-[#EAECF0]">
              
              <div className="mt-6 mb-8">
                <p className="text-[14px] font-medium text-[#667085] mb-4">Team Members</p>
                <div className="flex flex-wrap gap-4">
                  {project.members?.map((member: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 p-3 border border-[#EAECF0] rounded-xl bg-white w-full max-w-[240px]">
                      <div className="w-10 h-10 rounded-full bg-[#F2F4F7] flex items-center justify-center text-[#475467] font-bold text-xs flex-shrink-0">
                         {member.firstName?.[0] || member.name?.[0]}{member.lastName?.[0] || ""}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#101828] truncate">{member.name || `${member.firstName} ${member.lastName}`}</p>
                        <p className="text-[12px] text-[#667085] truncate">{getDeptNameFromUser(member.id || member.userId)}</p>
                        
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-[#EAECF0] rounded-2xl p-6 mb-8">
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
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-6 overflow-hidden">
                      {/* ✅ Using CustomTable2 instead of manual table */}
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

              <div className="border border-[#EAECF0] rounded-2xl p-6 mb-6">
                <WorkspaceProgressBar 
                  label="Project Progress (Overall)"
                  countText={`${overallStats.completed} of ${overallStats.total} tasks completed across all collaborators`}
                  progress={overallStats.progress}
                />
              </div>

              <div className="flex items-center justify-between pt-4 text-[13px] text-[#667085]">
                <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-[#98A2B3]" />
                    <span>Start Date – {formatDate(project.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Clock size={18} className="text-[#98A2B3]" />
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