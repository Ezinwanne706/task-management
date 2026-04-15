'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Search, Calendar, Loader2, AlertCircle, Briefcase, FolderOpenDot, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LeadsDetails from './LeadsDetails/LeadsDetails';
import toast from 'react-hot-toast';

// --- API ACTIONS ---
import { getRolesAction } from '@/actions/roles/getAllRoles';
import { getUsersAction } from '@/actions/users/getAllUsers';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getProjectsAction } from '@/actions/projects/getProject';

const LeadsStatus: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const [isRoleFilterOpen, setIsRoleFilterOpen] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<{id: string, name: string}>({ id: 'all', name: 'All Roles' });
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const ORGANIZATION_ID: string | undefined = undefined; 

  const fetchData = useCallback(async (roleId?: string) => {
    setLoading(true);
    try {
      const [roleRes, deptRes, userRes] = await Promise.all([
        getRolesAction({ pageSize: 100, organizationId: ORGANIZATION_ID }),
        getDepartmentsAction({ pageSize: 100 }),
        getUsersAction({
          organizationId: ORGANIZATION_ID,
          pageSize: 50,
          roleId: roleId === 'all' ? undefined : roleId,
        }),
      ]);

      const depts = deptRes.data || [];
      const rolesData = roleRes.data?.roles || [];
      const dataArray = Array.isArray(userRes.data) 
        ? userRes.data 
        : ((userRes.data as any)?.users || []);

      const usersWithMetrics = await Promise.all(dataArray.map(async (user: any) => {
        // 1. Fetch all tasks assigned to this user
        const taskRes = await getTasksAction({ assigneeId: user.id, pageSize: 100 });
        const tasks = Array.isArray(taskRes.data) ? taskRes.data : [];
        
        // 2. Calculate Task Metrics
        const doneTasks = tasks.filter((t: any) => {
          const status = (t.taskStatus || t.status || "").toUpperCase();
          return status === 'DONE' || status === 'COMPLETED';
        });

        const overdueCount = tasks.filter((t: any) => {
          const status = (t.taskStatus || t.status || "").toUpperCase();
          const isDone = status === 'DONE' || status === 'COMPLETED';
          const deadline = t.dueDate || t.endDate || t.due_date || t.deadline;
          if (isDone || !deadline) return false;
          return new Date(deadline).getTime() < Date.now();
        }).length;

        const completionPct = tasks.length > 0 ? (doneTasks.length / tasks.length) * 100 : 0;

        const uniqueProjectIds = new Set(
          tasks
            .map((t: any) => t.projectId || t.project_id)
            .filter((id) => id !== null && id !== undefined)
        );

        const dept = depts.find((d: any) => String(d.id) === String(user.departmentId));

        return { 
          ...user, 
          overdue: overdueCount, 
          completionRate: completionPct, 
          activeProjects: uniqueProjectIds.size, 
          deptName: dept ? (dept.name || dept.departmentName) : 'General'
        };
      }));

      setUsers(usersWithMetrics);
      setRoles(rolesData);
      setDepartments(depts);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to sync performance data");
    } finally {
      setLoading(false);
    }
  }, [ORGANIZATION_ID]);

  useEffect(() => {
    fetchData('all');
  }, [fetchData]);

  const handleRoleChange = (roleId: string, roleName: string) => {
    setSelectedRole({ id: roleId, name: roleName });
    setIsRoleFilterOpen(false);
    fetchData(roleId);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
      return fullName.includes(searchTerm.toLowerCase());
    });
  }, [users, searchTerm]);

  const avgComp = filteredUsers.length > 0 
    ? filteredUsers.reduce((acc, curr) => acc + curr.completionRate, 0) / filteredUsers.length 
    : 0;

  if (loading && users.length === 0) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-blue-600" size={40} />
        <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Syncing performance data...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 rounded-xl relative min-h-screen">
      {/* Overview */}
      <div className="mb-8 bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-black">Overview</h2>
          <div className="relative">
            <select className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-2 pr-8 text-sm text-gray-700 focus:outline-none cursor-pointer">
              <option>This Week</option>
              <option>This Month</option>
            </select>
            <Calendar className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-blue-500 rounded-lg p-4 bg-blue-50">
            <div className="flex items-center gap-2 mb-2">
              <img src="/Calendar Mark-2.svg" className="w-5 h-5" alt="icon" />
              <h3 className="text-lg font-light text-gray-800 leading-none">Total Staff</h3>
            </div>
            <p className="text-black font-bold text-2xl">{filteredUsers.length}</p>
            <p className="text-gray-600 text-xs font-medium">Active members in view</p>
          </div>
          <div className="border border-green-500 rounded-lg p-4 bg-green-50">
            <div className="flex items-center gap-2 mb-2">
              <img src="/Calendar Mark-3.svg" className="w-5 h-5" alt="icon" />
              <h3 className="text-lg font-light text-gray-800 leading-none">Status Summary</h3>
            </div>
            <p className="text-black font-bold text-2xl">{Math.round(avgComp)}%</p>
            <p className="text-green-600 font-bold text-xs uppercase tracking-tight">Average Completion</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 space-y-4 lg:space-y-0">
          <h2 className="text-xl font-bold text-black capitalize">
            {selectedRole.id === 'all' ? 'Organization Staff' : selectedRole.name.replace(/_/g, ' ')}
          </h2>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 w-full lg:w-auto">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search staff names..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 text-sm border border-gray-200 rounded-lg bg-gray-50 outline-none"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setIsRoleFilterOpen(!isRoleFilterOpen)}
                className="flex items-center px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 min-w-[180px] justify-between text-sm font-medium text-black capitalize"
              >
                {selectedRole.name.replace(/_/g, ' ')} <span className="text-[10px] opacity-50 ml-2">▼</span>
              </button>
              {isRoleFilterOpen && (
                <div className="absolute top-full right-0 mt-1 w-full sm:w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 max-h-72 overflow-y-auto p-1">
                  <button 
                    className="block w-full px-4 py-2 text-left hover:bg-blue-50 rounded-lg text-sm mb-1 font-bold text-blue-600"
                    onClick={() => handleRoleChange('all', 'All Roles')}
                  >
                    All Roles
                  </button>
                  {roles.map((r) => (
                    <button 
                      key={r.id}
                      className="block w-full px-4 py-2 text-left hover:bg-gray-50 rounded-lg text-sm text-gray-700 capitalize" 
                      onClick={() => handleRoleChange(r.id, r.name)}
                    >
                      {r.name.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredUsers.map((user) => {
            const roleData = roles.find(r => r.id === user.roleId);
            return (
              <div key={user.id} className="border border-gray-100 rounded-2xl p-6 bg-white shadow-sm relative hover:shadow-md transition-all duration-300">
                <div className="absolute top-6 right-6 px-3 py-1 bg-gray-50 rounded-lg border border-gray-100 text-[10px] font-bold text-gray-400 uppercase">
                  {user.deptName}
                </div>

                <div className="flex items-start gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xl uppercase shrink-0">
                    {user.firstName?.[0]}{user.lastName?.[0]}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 capitalize leading-none">{user.firstName} {user.lastName}</h3>
                    <p className="text-gray-400 text-xs font-black uppercase tracking-wider mt-2">
                      {roleData ? roleData.name.replace(/_/g, ' ') : 'Lead'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-6 text-gray-500 mb-6 text-sm font-bold">
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <FolderOpenDot size={14} className="opacity-70" /> {user.activeProjects} Active Projects 
                  </span>
                   <span className=" gap-0.5 ">|</span>
                  <span className={`flex items-center gap-1.5 whitespace-nowrap ${user.overdue > 0 ? 'text-red-500' : ''}`}>
                     <AlertTriangle size={14} className={`opacity-70 ${user.overdue > 0 ? 'text-red-500' : ''}`} /> 
                     {user.overdue} Overdue !
                  </span>
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <img src="/Bolt.svg" className="w-4 h-4" alt="Progress" />
                      <p className="text-gray-500 text-xs font-bold">Completion Rate</p>
                    </div>
                    <span className={`text-sm font-bold ${user.completionRate >= 80 ? 'text-green-600' : 'text-blue-600'}`}>
                      {Math.round(user.completionRate)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${user.completionRate}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className="bg-blue-500 h-full rounded-full"
                      style={{
                        backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.2) 5px, rgba(255,255,255,0.2) 10px)'
                      }}
                    />
                  </div>
                </div>

                <button
                  onClick={() => setSelectedLeadId(user.id)}
                  className="w-fit pr-4 py-2 text-blue-600 font-bold text-xs flex items-center justify-start transition-all hover:translate-x-1"
                >
                  View Profile Details
                  <img src="/oui_arrow-right.svg" className="w-4 h-4 ml-2" alt="arrow" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedLeadId && (
          <>
            <div className="fixed inset-0 bg-black/10 backdrop-blur-[2px] z-40" onClick={() => setSelectedLeadId(null)} />
            <motion.div
              className="fixed top-0 right-0 w-full md:w-3/4 lg:w-2/3 h-screen bg-white shadow-2xl z-50 overflow-hidden"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <LeadsDetails leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} roles={roles} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LeadsStatus;