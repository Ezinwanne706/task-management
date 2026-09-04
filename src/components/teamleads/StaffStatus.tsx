'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, Loader2, FolderOpenDot, AlertTriangle, 
  UserPlus, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LeadsDetails from './LeadsDetails/LeadsDetails';
import InviteLead from './InviteTeamLead'; 
import toast from 'react-hot-toast';
import { useUser } from '@/context/UserContext';
import LoadingSpinner from '../common/LoadingSpinner';
import Pagination from '../common/Pagination';
import InvitedUsersTable from './InvitedUsers';

// --- Actions & Imports ---
import { getRolesAction } from '@/actions/roles/getAllRoles';
import { getUsersAction } from '@/actions/users/getAllUsers';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getMembers } from '@/actions/members/getMembers'; 
import { getUserInvites } from '@/actions/invite/getUserInvites'; 
import { deleteUserInvite } from '@/actions/invite/deleteUserInvite'; 

interface InviteItem {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phoneNumber?: string;
  userType?: string;
  createdBy: string;
  status: string;
  createdAt: string;
  inviteExpiryTime: string;
}

const StaffStatus: React.FC = () => {
  const { realUser } = useUser();
  
  const [viewMode, setViewMode] = useState<'members' | 'invited'>('members');
  const [users, setUsers] = useState<any[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<InviteItem[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const [isTypeFilterOpen, setIsTypeFilterOpen] = useState<boolean>(false);
  const [selectedUserType, setSelectedUserType] = useState<string>('ALL');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  // States for Actions & Deletion
  const [selectedInviteForAction, setSelectedInviteForAction] = useState<any | null>(null);
  const [inviteToDelete, setInviteToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
      if (viewMode === 'members') {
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
          const memberRes = await getMembers({ userId: user.id, pageSize: 100 });
          const membershipCount = memberRes.success ? memberRes.data.length : 0;

          const taskRes = await getTasksAction({ assigneeId: user.id, pageSize: 100 } as any);
          const rawTasks = Array.isArray(taskRes?.data?.tasks) ? taskRes.data.tasks : (Array.isArray(taskRes.data) ? taskRes.data : []);
          const tasks = rawTasks.filter((t: any) => t.assignees?.some((a: any) => String(a.organizationId) === String(ORGANIZATION_ID)));
          
          const doneTasks = tasks.filter((t: any) => ['DONE', 'COMPLETED'].includes((t.taskStatus || t.status || "").toUpperCase()));
          const overdueCount = tasks.filter((t: any) => {
            const status = (t.taskStatus || t.status || "").toUpperCase();
            const deadline = t.deadline || t.dueDate;
            return !(['DONE', 'COMPLETED'].includes(status)) && deadline && new Date(deadline).getTime() < Date.now();
          }).length;

          const completionPct = tasks.length > 0 ? (doneTasks.length / tasks.length) * 100 : 0;
          const dept = depts.find((d: any) => String(d.id || d.departmentId) === String(user.departmentId));

          return { 
            ...user, 
            overdue: overdueCount, 
            completionRate: completionPct, 
            activeProjects: membershipCount, 
            deptName: dept ? (dept.name || dept.departmentName) : 'General'
          };
        }));

        setUsers(usersWithMetrics);
        setRoles(rolesData);
        setDepartments(depts);
      } else {
        const inviteRes = await getUserInvites({
          organizationId: ORGANIZATION_ID,
          currentPage: page,
          pageSize: PAGE_SIZE,
          search: searchTerm,
        });

        if (inviteRes) {
          setInvitedUsers(inviteRes.items || []);
          setTotalPages(inviteRes.totalPages || 1);
          setTotalCount(inviteRes.totalItems || 0);
        }
      }
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to sync data");
    } finally {
      setLoading(false);
    }
  }, [ORGANIZATION_ID, searchTerm, viewMode]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchData(selectedUserType, currentPage);
    }, 400);
    return () => clearTimeout(handler);
  }, [fetchData, selectedUserType, currentPage]);

  const handleConfirmDelete = async () => {
    if (!inviteToDelete) return;
    setIsDeleting(true);
    try {
      await deleteUserInvite(inviteToDelete.id);
      toast.success("Invite deleted successfully");
      fetchData(selectedUserType, currentPage);
      setInviteToDelete(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete invite");
    } finally {
      setIsDeleting(false);
    }
  };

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
    <div className="bg-gray-50 rounded-xl relative min-h-screen space-y-6">
      {/* Tab Navigation - AT THE TOP */}
      <div className="flex bg-gray-100 p-1 rounded-lg w-fit">
        <button 
          onClick={() => { setViewMode('members'); setCurrentPage(1); }}
          className={`px-4 py-2 text-sm font-bold rounded-md transition-all ${viewMode === 'members' ? 'bg-black text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Staff Members
        </button>
        <button 
          onClick={() => { setViewMode('invited'); setCurrentPage(1); }}
          className={`px-4 py-2 text-sm font-bold rounded-md transition-all ${viewMode === 'invited' ? 'bg-black text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Invited Users
        </button>
      </div>

      {/* Overview Cards - ONLY for Staff Members View */}
      {viewMode === 'members' && (
        <div className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm">
          <h2 className="text-xl md:text-[20px] font-bold text-black mb-4">Overview</h2>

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
      )}

      {/* Main Content - Only one view at a time */}
      {loading ? (
        <LoadingSpinner size="lg" message={viewMode === 'members' ? 'Loading staff...' : 'Loading invitations...'} />
      ) : viewMode === 'members' ? (
        /* STAFF MEMBERS VIEW */
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 space-y-4 lg:space-y-0">
            <h2 className="text-xl font-bold text-black capitalize">
              {USER_TYPES.find(t => t.id === selectedUserType)?.name}
            </h2>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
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

          {users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <UserPlus className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-gray-900 font-bold text-lg mb-2">No staff members found</h3>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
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

              {/* PAGINATION FOR STAFF MEMBERS */}
              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalCount}
                  pageSize={PAGE_SIZE}
                  loading={loading}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          )}
        </div>
      ) : (
        /* INVITED USERS TABLE VIEW - WITH PAGINATION */
        <InvitedUsersTable
          data={invitedUsers}
          loading={loading}
          onUpdate={(invite) => setSelectedInviteForAction(invite)}
          onDelete={(invite) => setInviteToDelete(invite)}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Invite Management Modal */}
      <InviteLead 
        isOpen={!!selectedInviteForAction}
        onClose={() => setSelectedInviteForAction(null)}
        inviteData={selectedInviteForAction}
        onSuccess={() => {
          setSelectedInviteForAction(null);
          fetchData(selectedUserType, currentPage);
        }}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {inviteToDelete && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]" 
              onClick={() => setInviteToDelete(null)} 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 m-auto w-[90%] max-w-md h-fit bg-white rounded-2xl shadow-2xl z-[110] p-6 text-center"
            >
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Invitation?</h3>
              <p className="text-gray-500 text-sm mb-8">
                Are you sure you want to delete the invite for <span className="font-bold text-gray-800">{inviteToDelete.email}</span>?
              </p>
              <div className="flex gap-3">
                <button
                  disabled={isDeleting}
                  onClick={() => setInviteToDelete(null)}
                  className="flex-1 py-3 px-4 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="flex-1 py-3 px-4 bg-red-500 text-white rounded-xl text-sm font-bold hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  {isDeleting ? <Loader2 className="animate-spin" size={18} /> : "Yes, Delete"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      
      {/* Sidebar for Details */}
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

export default StaffStatus;