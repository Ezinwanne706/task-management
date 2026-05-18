/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Calendar, Loader2, FolderOpenDot, AlertTriangle, UserPlus, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LeadsDetails from './LeadsDetails/LeadsDetails';
import toast from 'react-hot-toast';
import { useUser } from '@/context/UserContext'; 

// --- Actions ---
import { getRolesAction } from '@/actions/roles/getAllRoles';
import { getUsersAction } from '@/actions/users/getAllUsers';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getMembers } from '@/actions/members/getMembers'; 

const LeadsStatus: React.FC = () => {
  const { realUser } = useUser();
  
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const [isTypeFilterOpen, setIsTypeFilterOpen] = useState<boolean>(false);
  const [selectedUserType, setSelectedUserType] = useState<string>('ALL');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const PAGE_SIZE = 10; 

  const ORGANIZATION_ID = realUser?.organizationId;
  const USER_TYPES = [
    { id: 'ALL', name: 'All User Types' },
    { id: 'MANAGEMENTSTAFF', name: 'Management Staff' },
    { id: 'TEAMLEAD', name: 'Team Lead' }
  ];

  const fetchData = useCallback(async (userTypeFilter: string, page: number) => {
    if (!ORGANIZATION_ID) return;

    setLoading(true);
    try {
      const userParams: any = {
        organizationId: ORGANIZATION_ID,
        currentPage: page,
        pageSize: PAGE_SIZE,
      };

      if (userTypeFilter !== 'ALL') userParams.userType = userTypeFilter;
      if (searchTerm) userParams.search = searchTerm;

      const [roleRes, deptRes, userRes] = await Promise.all([
        getRolesAction({ pageSize: 100, organizationId: ORGANIZATION_ID }),
        getDepartmentsAction({ pageSize: 100 }),
        getUsersAction(userParams),
      ]);

      const depts = Array.isArray(deptRes.data) ? deptRes.data : (deptRes.data?.departments || []);
      const rolesData = Array.isArray(roleRes.data) ? roleRes.data : (roleRes.data?.roles || []);
      
      if (userRes.success) {
        setTotalPages(userRes.pagination?.totalPages || 1);
        setTotalCount(userRes.total || 0);
      }

      const dataArray = userRes.data || [];

      const usersWithMetrics = await Promise.all(dataArray.map(async (user: any) => {
        // --- 1. Fetch Project Memberships (True Membership Count) ---
        const memberRes = await getMembers({ userId: user.id, pageSize: 100 });
        const memberData = memberRes.success ? memberRes.data : [];
        const membershipCount = memberData.length;

        // --- 2. Fetch Tasks for Completion/Overdue metrics ---
        const taskRes = await getTasksAction({ assigneeId: user.id, pageSize: 100 } as any);
        const rawTasks = Array.isArray(taskRes?.data?.tasks) ? taskRes.data.tasks : (Array.isArray(taskRes.data) ? taskRes.data : []);
        
        const tasks = rawTasks.filter((t: any) => 
            t.assignees?.some((a: any) => String(a.organizationId) === String(ORGANIZATION_ID))
        );
        
        const doneTasks = tasks.filter((t: any) => {
          const status = (t.taskStatus || t.status || "").toUpperCase();
          return status === 'DONE' || status === 'COMPLETED';
        });

        const overdueCount = tasks.filter((t: any) => {
          const status = (t.taskStatus || t.status || "").toUpperCase();
          const isDone = status === 'DONE' || status === 'COMPLETED';
          const deadline = t.deadline || t.dueDate;
          if (isDone || !deadline) return false;
          return new Date(deadline).getTime() < Date.now();
        }).length;

        const completionPct = tasks.length > 0 ? (doneTasks.length / tasks.length) * 100 : 0;
        const dept = depts.find((d: any) => String(d.id || d.departmentId) === String(user.departmentId));

        return { 
          ...user, 
          overdue: overdueCount, 
          completionRate: completionPct, 
          activeProjects: membershipCount, // UPDATED: Now uses membership count instead of task project count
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
  }, [ORGANIZATION_ID, searchTerm]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchData(selectedUserType, currentPage);
    }, 400);
    return () => clearTimeout(handler);
  }, [fetchData, selectedUserType, currentPage]);

  const handleTypeChange = (typeId: string) => {
    setSelectedUserType(typeId);
    setIsTypeFilterOpen(false);
    setCurrentPage(1); 
  };

  const avgComp = users.length > 0 
    ? users.reduce((acc, curr) => acc + curr.completionRate, 0) / users.length 
    : 0;

  const getPerformanceLabel = (rate: number) => {
    if (rate > 75) return "Above Average";
    if (rate >= 45) return "Average";
    return "Below Average";
  };

  return (
    <div className="bg-gray-50 rounded-xl relative min-h-screen">
      {/* Overview Cards */}
      <div className="mb-8 bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-[20px] font-bold text-black">Overview</h2>
          <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>This Week</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-blue-500 rounded-lg p-4 bg-blue-50">
            <div className="flex items-center gap-2 mb-2">
              <img src="/Calendar Mark-2.svg" className="w-5 h-5" alt="icon" />
              <h3 className="text-lg font-light text-gray-800">Total Staff</h3>
            </div>
            <p className="text-black font-bold text-2xl">{totalCount.toString().padStart(2, '0')}</p>
            <p className="text-gray-600 text-xs font-medium tracking-tighter">
              Across {selectedUserType === 'ALL' ? 'Management & Team Leads' : selectedUserType}
            </p>
          </div>
          <div className="border border-green-500 rounded-lg p-4 bg-green-50">
            <div className="flex items-center gap-2 mb-2">
              <img src="/Calendar Mark-3.svg" className="w-5 h-5" alt="icon" />
              <h3 className="text-lg font-light text-gray-800">Average Completion</h3>
            </div>
            <p className="text-black font-bold text-2xl">{Math.round(avgComp)}%</p>
            <p className="text-green-600 font-bold text-xs uppercase tracking-tight">
              {getPerformanceLabel(avgComp)}
            </p>
          </div>
        </div>
      </div>

      {/* Main List Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 min-h-[500px] flex flex-col">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 space-y-4 lg:space-y-0">
          <h2 className="text-xl font-bold text-black capitalize">
            {USER_TYPES.find(t => t.id === selectedUserType)?.name}
          </h2>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 w-full lg:w-auto">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search staff..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full py-2.5 pl-10 pr-4 text-sm border border-gray-200 rounded-lg bg-gray-50 outline-none"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setIsTypeFilterOpen(!isTypeFilterOpen)}
                className="flex items-center px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 min-w-[200px] justify-between text-sm font-bold text-black"
              >
                {USER_TYPES.find(t => t.id === selectedUserType)?.name}
                <span className="text-[10px] opacity-50 ml-2">▼</span>
              </button>
              {isTypeFilterOpen && (
                <div className="absolute top-full right-0 mt-1 w-full sm:w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-1 overflow-hidden">
                  {USER_TYPES.map((type) => (
                    <button 
                      key={type.id}
                      className={`block w-full px-4 py-2 text-left rounded-lg text-sm mb-1 transition-all ${
                        selectedUserType === type.id ? 'bg-blue-600 text-white font-bold' : 'hover:bg-gray-50 text-gray-700'
                      }`} 
                      onClick={() => handleTypeChange(type.id)}
                    >
                      {type.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {loading && users.length === 0 ? (
           <div className="flex-1 flex flex-col items-center justify-center py-20">
             <Loader2 className="animate-spin text-blue-600" size={32} />
           </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
               <UserPlus className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-gray-900 font-bold text-lg mb-2">No staff members found</h3>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 items-stretch">
              {users.map((user) => {
                const roleData = roles.find(r => String(r.id) === String(user.roleId));
                return (
                  <div key={user.id} className="border border-gray-100 rounded-2xl p-6 bg-white shadow-sm relative hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="absolute top-6 right-6 px-3 py-1 bg-gray-50 rounded-lg border border-gray-100 text-[10px] font-bold text-gray-400 uppercase">
                        {user.deptName}
                      </div>

                      <div className="flex items-start gap-4 mb-6">
                        <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xl uppercase shrink-0 border border-blue-100">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div className="pr-16">
                          <h3 className="text-lg font-bold text-gray-900 capitalize leading-none mb-2 truncate">
                            {user.firstName} {user.lastName}
                          </h3>
                          <p className="text-gray-400 text-[11px] font-black uppercase tracking-wider">
                            {roleData ? roleData.name.replace(/_/g, ' ') : user.userType?.replace(/_/g, ' ') || 'Staff'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-gray-500 mb-6 text-sm font-bold">
                        <span className="flex items-center gap-1.5">
                          <FolderOpenDot size={14} className="text-blue-500" /> {user.activeProjects} Projects 
                        </span>
                        <span className={`flex items-center gap-1.5 ${user.overdue > 0 ? 'text-red-500' : ''}`}>
                          <AlertTriangle size={14} /> 
                          {user.overdue} Overdue
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-gray-500 text-xs font-bold">Completion Rate</p>
                          <span className="text-sm font-bold text-blue-600">{Math.round(user.completionRate)}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${user.completionRate}%` }}
                            transition={{ duration: 0.8 }}
                            className="bg-blue-500 h-full rounded-full"
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedLeadId(user.id)}
                        className="w-fit pr-4 py-2 text-blue-600 font-bold text-xs flex items-center hover:translate-x-1 transition-transform"
                      >
                        View Profile
                        <img src="/oui_arrow-right.svg" className="w-4 h-4 ml-2" alt="arrow" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination UI */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-between border-t border-gray-100 pt-6">
                <p className="text-xs text-gray-500 font-medium">
                  Showing <span className="text-black font-bold">{(currentPage - 1) * PAGE_SIZE + 1}</span> to <span className="text-black font-bold">{Math.min(currentPage * PAGE_SIZE, totalCount)}</span> of <span className="text-black font-bold">{totalCount}</span>
                </p>
                <div className="flex items-center gap-2">
                  <button 
                    disabled={currentPage === 1} 
                    onClick={() => setCurrentPage(p => p - 1)}
                    className="p-2 border rounded-lg disabled:opacity-30 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <div className="flex gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                      <button
                        key={num}
                        onClick={() => setCurrentPage(num)}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${currentPage === num ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'}`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                  <button 
                    disabled={currentPage === totalPages} 
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="p-2 border rounded-lg disabled:opacity-30 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {selectedLeadId && (
          <>
            <div className="fixed inset-0 bg-black/20 backdrop-blur-[1px] z-40" onClick={() => setSelectedLeadId(null)} />
            <motion.div
              className="fixed top-0 right-0 w-full md:w-3/4 lg:w-2/3 h-screen bg-white shadow-2xl z-50 overflow-hidden"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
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
// 'use client';

// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import { Search, Calendar, Loader2, FolderOpenDot, AlertTriangle } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import LeadsDetails from './LeadsDetails/LeadsDetails';
// import toast from 'react-hot-toast';

// // --- API ACTIONS ---
// import { getRolesAction } from '@/actions/roles/getAllRoles';
// import { getUsersAction } from '@/actions/users/getAllUsers';
// import { getTasksAction } from '@/actions/tasks/getAllTask';
// import { getDepartmentsAction } from '@/actions/departments/getDepartment';

// const LeadsStatus: React.FC = () => {
//   // --- STATE ---
//   const [users, setUsers] = useState<any[]>([]);
//   const [roles, setRoles] = useState<any[]>([]);
//   const [departments, setDepartments] = useState<any[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [searchTerm, setSearchTerm] = useState<string>('');
  
//   // User Type Filter State
//   const [isTypeFilterOpen, setIsTypeFilterOpen] = useState<boolean>(false);
//   const [selectedUserType, setSelectedUserType] = useState<string>('ALL');
//   const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

//   // Constants
//   const ORGANIZATION_ID: string | undefined = undefined; 
//   const USER_TYPES = [
//     { id: 'ALL', name: 'All User Types' },
//     { id: 'MANAGEMENTSTAFF', name: 'Management Staff' },
//     { id: 'TEAMLEAD', name: 'Team Lead' }
//   ];

//   // --- DATA FETCHING ---
//   const fetchData = useCallback(async (userTypeFilter: string) => {
//     setLoading(true);
//     try {
//       const [roleRes, deptRes, userRes] = await Promise.all([
//         getRolesAction({ pageSize: 100, organizationId: ORGANIZATION_ID }),
//         getDepartmentsAction({ pageSize: 100 }),
//         getUsersAction({
//           organizationId: ORGANIZATION_ID,
//           pageSize: 100,
//         }),
//       ]);

//       const depts = deptRes.data || [];
//       const rolesData = Array.isArray(roleRes.data) ? roleRes.data : (roleRes.data?.roles || []);
      
//       let dataArray = Array.isArray(userRes.data) 
//         ? userRes.data 
//         : ((userRes.data as any)?.users || []);

//       // Apply User Type Filtering
//       if (userTypeFilter !== 'ALL') {
//         dataArray = dataArray.filter((u: any) => u.userType === userTypeFilter);
//       }

//       // Fetch Metrics for each user
//       const usersWithMetrics = await Promise.all(dataArray.map(async (user: any) => {
//         const taskRes = await getTasksAction({ assigneeId: user.id, pageSize: 100 });
//         const tasks = Array.isArray(taskRes.data) ? taskRes.data : [];
        
//         // Calculate Task Stats
//         const doneTasks = tasks.filter((t: any) => {
//           const status = (t.taskStatus || t.status || "").toUpperCase();
//           return status === 'DONE' || status === 'COMPLETED';
//         });

//         const overdueCount = tasks.filter((t: any) => {
//           const status = (t.taskStatus || t.status || "").toUpperCase();
//           const isDone = status === 'DONE' || status === 'COMPLETED';
//           const deadline = t.dueDate || t.endDate || t.deadline;
//           if (isDone || !deadline) return false;
//           return new Date(deadline).getTime() < Date.now();
//         }).length;

//         const completionPct = tasks.length > 0 ? (doneTasks.length / tasks.length) * 100 : 0;
//         const uniqueProjectIds = new Set(tasks.map((t: any) => t.projectId).filter(id => id));
//         const dept = depts.find((d: any) => String(d.id) === String(user.departmentId));

//         return { 
//           ...user, 
//           overdue: overdueCount, 
//           completionRate: completionPct, 
//           activeProjects: uniqueProjectIds.size, 
//           deptName: dept ? (dept.name || dept.departmentName) : 'General'
//         };
//       }));

//       setUsers(usersWithMetrics);
//       setRoles(rolesData);
//       setDepartments(depts);
//     } catch (err) {
//       console.error("Fetch error:", err);
//       toast.error("Failed to sync performance data");
//     } finally {
//       setLoading(false);
//     }
//   }, [ORGANIZATION_ID]);

//   useEffect(() => {
//     fetchData('ALL');
//   }, [fetchData]);

//   // --- HANDLERS ---
//   const handleTypeChange = (typeId: string) => {
//     setSelectedUserType(typeId);
//     setIsTypeFilterOpen(false);
//     fetchData(typeId);
//   };

//   const filteredUsers = useMemo(() => {
//     return users.filter((u) => {
//       const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
//       return fullName.includes(searchTerm.toLowerCase());
//     });
//   }, [users, searchTerm]);

//   const avgComp = filteredUsers.length > 0 
//     ? filteredUsers.reduce((acc, curr) => acc + curr.completionRate, 0) / filteredUsers.length 
//     : 0;


//   if (loading && users.length === 0) {
//     return (
//       <div className="h-96 flex flex-col items-center justify-center gap-4">
//         <Loader2 className="animate-spin text-blue-600" size={40} />
//         <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Syncing Performance Data...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-gray-50 rounded-xl relative min-h-screen">
//       {/* Overview Stats */}
//       <div className="mb-8 bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
//         <div className="flex justify-between items-center mb-4">
//           <h2 className="text-xl md:text-2xl font-bold text-black">Overview</h2>
//           <div className="relative">
//             <select className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-2 pr-8 text-sm text-gray-700 focus:outline-none cursor-pointer">
//               <option>This Week</option>
//               <option>This Month</option>
//             </select>
//             <Calendar className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <div className="border border-blue-500 rounded-lg p-4 bg-blue-50">
//             <div className="flex items-center gap-2 mb-2">
//               <img src="/Calendar Mark-2.svg" className="w-5 h-5" alt="icon" />
//               <h3 className="text-lg font-light text-gray-800">Total Staff</h3>
//             </div>
//             <p className="text-black font-bold text-2xl">{filteredUsers.length}</p>
//             <p className="text-gray-600 text-xs font-medium uppercase tracking-tighter">Current Filter Applied</p>
//           </div>
//           <div className="border border-green-500 rounded-lg p-4 bg-green-50">
//             <div className="flex items-center gap-2 mb-2">
//               <img src="/Calendar Mark-3.svg" className="w-5 h-5" alt="icon" />
//               <h3 className="text-lg font-light text-gray-800">Average Completion</h3>
//             </div>
//             <p className="text-black font-bold text-2xl">{Math.round(avgComp)}%</p>
//             <p className="text-green-600 font-bold text-xs uppercase tracking-tight">Across filtered view</p>
//           </div>
//         </div>
//       </div>

//       <div className="bg-white rounded-lg shadow-sm p-4">
//         {/* Search and User Type Filter Header */}
//         <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 space-y-4 lg:space-y-0">
//           <h2 className="text-xl font-bold text-black capitalize">
//             {USER_TYPES.find(t => t.id === selectedUserType)?.name}
//           </h2>
          
//           <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 w-full lg:w-auto">
//             <div className="relative w-full">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search staff..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full py-2.5 pl-10 pr-4 text-sm border border-gray-200 rounded-lg bg-gray-50 outline-none"
//               />
//             </div>

//             <div className="relative">
//               <button
//                 onClick={() => setIsTypeFilterOpen(!isTypeFilterOpen)}
//                 className="flex items-center px-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 min-w-[200px] justify-between text-sm font-bold text-black"
//               >
//                 {USER_TYPES.find(t => t.id === selectedUserType)?.name}
//                 <span className="text-[10px] opacity-50 ml-2">▼</span>
//               </button>
//               {isTypeFilterOpen && (
//                 <div className="absolute top-full right-0 mt-1 w-full sm:w-64 bg-white border border-gray-200 rounded-xl shadow-xl z-50 p-1 overflow-hidden">
//                   {USER_TYPES.map((type) => (
//                     <button 
//                       key={type.id}
//                       className={`block w-full px-4 py-2 text-left rounded-lg text-sm mb-1 transition-all ${
//                         selectedUserType === type.id ? 'bg-blue-600 text-white font-bold' : 'hover:bg-gray-50 text-gray-700'
//                       }`} 
//                       onClick={() => handleTypeChange(type.id)}
//                     >
//                       {type.name}
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Staff Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           {filteredUsers.map((user) => {
//             // Cross-check Role ID with Role Master List
//             const roleData = roles.find(r => String(r.id) === String(user.roleId));
            
//             return (
//               <div key={user.id} className="border border-gray-100 rounded-2xl p-6 bg-white shadow-sm relative hover:shadow-md transition-all duration-300 group">
//                 {/* Department Badge */}
//                 <div className="absolute top-6 right-6 px-3 py-1 bg-gray-50 rounded-lg border border-gray-100 text-[10px] font-bold text-gray-400 uppercase">
//                   {user.deptName}
//                 </div>

//                 <div className="flex items-start gap-4 mb-6">
//                   <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xl uppercase shrink-0 border border-blue-100">
//                     {user.firstName?.[0]}{user.lastName?.[0]}
//                   </div>
//                   <div>
//                     <h3 className="text-lg font-bold text-gray-900 capitalize leading-none mb-2">
//                       {user.firstName} {user.lastName}
//                     </h3>
//                     <p className="text-gray-400 text-[11px] font-black uppercase tracking-wider">
//                       {roleData ? roleData.name.replace(/_/g, ' ') : user.userType || 'Staff'}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-center gap-6 text-gray-500 mb-6 text-sm font-bold">
//                   <span className="flex items-center gap-1.5 whitespace-nowrap">
//                     <FolderOpenDot size={14} className="opacity-70 text-blue-500" /> {user.activeProjects} Projects 
//                   </span>
//                    <span className="opacity-10 text-black">|</span>
//                   <span className={`flex items-center gap-1.5 whitespace-nowrap ${user.overdue > 0 ? 'text-red-500' : ''}`}>
//                      <AlertTriangle size={14} className={`opacity-70 ${user.overdue > 0 ? 'text-red-500' : ''}`} /> 
//                      {user.overdue} Overdue
//                   </span>
//                 </div>

//                 {/* Progress Bar */}
//                 <div className="mb-6">
//                   <div className="flex items-center justify-between mb-2">
//                     <div className="flex items-center gap-2">
//                       <img src="/Bolt.svg" className="w-4 h-4" alt="Bolt" />
//                       <p className="text-gray-500 text-xs font-bold">Completion Rate</p>
//                     </div>
//                     <span className="text-sm font-bold text-blue-600">{Math.round(user.completionRate)}%</span>
//                   </div>
//                   <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
//                     <motion.div
//                       initial={{ width: 0 }}
//                       animate={{ width: `${user.completionRate}%` }}
//                       transition={{ duration: 1, ease: "easeOut" }}
//                       className="bg-blue-500 h-full rounded-full"
//                     />
//                   </div>
//                 </div>

//                 <button
//                   onClick={() => setSelectedLeadId(user.id)}
//                   className="w-fit pr-4 py-2 text-blue-600 font-bold text-xs flex items-center hover:translate-x-1 transition-transform"
//                 >
//                   View Profile
//                   <img src="/oui_arrow-right.svg" className="w-4 h-4 ml-2" alt="arrow" />
//                 </button>
//               </div>
//             );
//           })}
//         </div>
//       </div>

//       {/* Details Slide-over */}
//       <AnimatePresence>
//         {selectedLeadId && (
//           <>
//             <div className="fixed inset-0 bg-black/20 backdrop-blur-[1px] z-40" onClick={() => setSelectedLeadId(null)} />
//             <motion.div
//               className="fixed top-0 right-0 w-full md:w-3/4 lg:w-2/3 h-screen bg-white shadow-2xl z-50 overflow-hidden"
//               initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
//               transition={{ type: 'spring', damping: 30, stiffness: 300 }}
//             >
//               <LeadsDetails leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} roles={roles} />
//             </motion.div>
//           </>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// };

// export default LeadsStatus;