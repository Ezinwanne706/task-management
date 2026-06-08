/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Loader2, MoreVertical, X, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useUser } from '@/context/UserContext';
import { getProjectsAction } from '@/actions/projects/getProject'; 
import { getUsersAction } from '@/actions/users/getAllUsers'; 
import { getDepartmentsAction } from '@/actions/departments/getDepartment'; 
import { approveProject } from '@/actions/projects/approveProject';
import { declineProject } from '@/actions/projects/declineProject';

interface ProjectApproval {
  id: string;
  projectName: string;
  createdBy: string;       
  departmentName: string; 
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  approvalStatus: 'PENDING' | 'APPROVED' | 'DECLINED';
  approvedBy: string | null; 
  declinedBy: string | null; 
  reason?: string;
  approverId: string[];
}

const ApprovalPage = () => {
  const { realUser } = useUser();
  const ORGANIZATION_ID = realUser?.organizationId;
  const CURRENT_USER_ID = realUser?.userId;

  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const [approvals, setApprovals] = useState<ProjectApproval[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  
  // Track separate counts for both tabs so they don't overwrite each other
  const [allCount, setAllCount] = useState<number>(0);
  const [myCount, setMyCount] = useState<number>(0);
  
  const PAGE_SIZE = 10; 
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'APPROVE' | 'DECLINE' | null;
    targetItemId: string | null;
    reason: string;
  }>({
    isOpen: false,
    type: null,
    targetItemId: null,
    reason: '',
  });

  // Reset pagination page to 1 on search queries or tab view toggles
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm]);

  // Background sync for the "My Approvals" count indicator badge
  useEffect(() => {
    if (!ORGANIZATION_ID || !CURRENT_USER_ID) return;

    const fetchMyCountOnly = async () => {
      try {
        const res = await getProjectsAction({
          organizationId: ORGANIZATION_ID,
          approverId: CURRENT_USER_ID,
          pageSize: 1, // Minimize payload footprint since we just need the metadata total
        });
        if (res.success) {
          setMyCount(res.total || 0);
        }
      } catch (err) {
        console.error("Error fetching background tab counts:", err);
      }
    };

    fetchMyCountOnly();
  }, [ORGANIZATION_ID, CURRENT_USER_ID, approvals]); // Updates if approvals alter status

  const fetchData = useCallback(async () => {
    if (!ORGANIZATION_ID) return;
    setLoading(true);
    try {
      // Server-side filtration criteria based on active tab view
      const projectFilters: any = {
        organizationId: ORGANIZATION_ID, 
        currentPage: currentPage, 
        pageSize: PAGE_SIZE,
        search: searchTerm || undefined
      };

      if (activeTab === 'my' && CURRENT_USER_ID) {
        projectFilters.approverId = CURRENT_USER_ID;
      }

      const [projectsRes, usersRes, deptsRes] = await Promise.all([
        getProjectsAction(projectFilters),
        getUsersAction({ organizationId: ORGANIZATION_ID, pageSize: 100 }),
        getDepartmentsAction({ organizationId: ORGANIZATION_ID, pageSize: 100 })
      ]);

      const userLookup: Record<string, { name: string; departmentId: string }> = {};
      const usersArray = usersRes?.data || [];
      if (Array.isArray(usersArray)) {
        usersArray.forEach((user: any) => {
          const targetId = user.id || user.userId;
          const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
          if (targetId) {
            userLookup[targetId] = {
              name: fullName || user.username || 'Unknown User',
              departmentId: user.departmentId || ''
            };
          }
        });
      }

      const deptLookup: Record<string, string> = {};
      const deptsArray = deptsRes?.data?.departments || deptsRes?.data || [];
      if (Array.isArray(deptsArray)) {
        deptsArray.forEach((dept: any) => {
          if (dept.id) {
            deptLookup[dept.id] = dept.name;
          }
        });
      }

      if (projectsRes.success && Array.isArray(projectsRes.data)) {
        const mappedApprovals: ProjectApproval[] = projectsRes.data.map((proj: any) => {
          const finalApprovalStatus = proj.approvalStatus || 'PENDING';
          const creatorData = userLookup[proj.createdBy];
          const resolvedCreatorName = creatorData ? creatorData.name : proj.createdBy;
          
          let resolvedDeptName = 'General';
          if (creatorData && creatorData.departmentId) {
            resolvedDeptName = deptLookup[creatorData.departmentId] || 'General';
          } else if (proj.department?.name) {
            resolvedDeptName = proj.department.name;
          }

          let resolvedHandledByName = '-';
          if (finalApprovalStatus === 'APPROVED' && proj.approvedBy) {
            resolvedHandledByName = userLookup[proj.approvedBy]?.name || proj.approvedBy;
          } else if (finalApprovalStatus === 'DECLINED' && proj.declinedBy) {
            resolvedHandledByName = userLookup[proj.declinedBy]?.name || proj.declinedBy;
          }

          const rawApproverIds = Array.isArray(proj.approverIds) 
            ? proj.approverIds 
            : Array.isArray(proj.approverIDs) 
            ? proj.approverIDs 
            : [];

          return {
            id: proj.id,
            projectName: proj.title || 'Untitled Project',
            createdBy: resolvedCreatorName,
            departmentName: resolvedDeptName,
            priority: proj.projectPriority || 'MEDIUM',
            approvalStatus: finalApprovalStatus,
            approvedBy: finalApprovalStatus === 'APPROVED' ? resolvedHandledByName : null,
            declinedBy: finalApprovalStatus === 'DECLINED' ? resolvedHandledByName : null,
            reason: proj.declineReason || '',
            approverId: rawApproverIds.map((id: any) => String(id))
          };
        });

        setApprovals(mappedApprovals);
        
        // Dynamically update context targets without causing visual layout state snaps
        if (activeTab === 'all') {
          setAllCount(projectsRes.total || mappedApprovals.length);
        }
        setTotalPages(Math.ceil((projectsRes.total || mappedApprovals.length) / PAGE_SIZE) || 1);
      }
    } catch (err) {
      console.error("Aggregation payload load error:", err);
      toast.error("Failed to map user identities or department lists completely.");
    } finally {
      setLoading(false);
    }
  }, [ORGANIZATION_ID, currentPage, searchTerm, activeTab, CURRENT_USER_ID]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openActionModal = (id: string, type: 'APPROVE' | 'DECLINE') => {
    setModalConfig({ isOpen: true, type, targetItemId: id, reason: '' });
    setActiveDropdownId(null);
  };

  const handleStatusSubmit = async () => {
    const { targetItemId, type, reason } = modalConfig;
    if (!targetItemId || !type) return;

    if (!reason.trim()) {
      toast.error("Please specify an operational review comment.");
      return;
    }

    setIsSubmitting(true);

    try {
      const activeUserDisplayName = `${realUser?.fullName || ''}`.trim() || 'Current User';
      
      if (type === 'APPROVE') {
        await approveProject(targetItemId, { reason });
      } else {
        await declineProject(targetItemId, { reason });
      }

      setApprovals(prev => prev.map(item => {
        if (item.id === targetItemId) {
          return {
            ...item,
            approvalStatus: type === 'APPROVE' ? 'APPROVED' : 'DECLINED',
            approvedBy: type === 'APPROVE' ? activeUserDisplayName : null,
            declinedBy: type === 'DECLINE' ? activeUserDisplayName : null,
            reason: reason
          };
        }
        return item;
      }));

      toast.success(`Project has been successfully ${type === 'APPROVE' ? 'Approved' : 'Declined'}!`);
      setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' });

    } catch (error: any) {
      console.error("Status modification error:", error);
      toast.error(error?.message || "Could not execute structural status modification routines.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6 rounded-xl">
      {/* Search Header Wrapper */}
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Approvals</h1>
          <p className="text-sm text-gray-500">Manage approvals of incoming projects.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-2 pl-10 pr-4 text-sm border border-gray-200 rounded-lg bg-gray-50 outline-none focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* Tab Controls Selector layout with side badge numbers */}
      <div className="mb-6 flex gap-6 border-b border-gray-200">
        <button 
          onClick={() => setActiveTab('all')} 
          className={`pb-3 text-sm font-bold relative transition-colors flex items-center gap-2 ${activeTab === 'all' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <span>All Approvals</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
            {allCount}
          </span>
          {activeTab === 'all' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveTab('my')} 
          className={`pb-3 text-sm font-bold relative transition-colors flex items-center gap-2 ${activeTab === 'my' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
        >
          <span>My Approvals</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${activeTab === 'my' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
            {myCount}
          </span>
          {activeTab === 'my' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 min-h-100 flex flex-col justify-between">
        <div className="flex-1 overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
          ) : approvals.length === 0 ? (
            <div className="flex items-center justify-center py-20 text-center">
              <p className="text-gray-400 text-sm">No workspace approvals matching criteria rules.</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-500 text-sm font-black uppercase tracking-widest">
                  <th className="px-4 py-3">Project Title</th>
                  <th className="px-4 py-3">Created By</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Approval Status</th>
                  <th className="px-4 py-3">Approved By</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {approvals.map((item) => (
                  <tr key={item.id} className="bg-white border border-gray-50 hover:bg-gray-50 transition-colors group">
                    <td className="px-4 py-4 rounded-l-xl border-y border-l border-gray-100 text-sm">
                      <div className="font-bold text-gray-900">{item.projectName}</div>
                    </td>
                    <td className="px-4 py-4 border-y border-gray-100 text-sm text-gray-700 font-medium">
                      {item.createdBy}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span className="px-2.5 py-1 text-m font-semibold text-gray-600">
                        {item.departmentName}
                      </span>
                    </td>
                    <td className="px-4 py-4 border-y border-gray-100 text-sm">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.priority === 'HIGH' ? 'bg-red-50 text-red-600 border border-red-100' :
                        item.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                        'bg-green-50 text-green-600 border border-green-100'
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-4 py-4 border-y border-gray-100 text-sm">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${
                        item.approvalStatus === 'APPROVED' ? 'bg-green-50 text-green-600' :
                        item.approvalStatus === 'DECLINED' ? 'bg-red-50 text-red-600' :
                        'bg-amber-50 text-amber-600'
                      }`}>
                        {item.approvalStatus}
                      </span>
                    </td>
                    <td className="px-4 py-4 border-y border-gray-100 text-xs text-gray-700 font-medium italic">
                      {item.approvalStatus === 'APPROVED' ? (item.approvedBy || '-') : (item.declinedBy || '-')}
                    </td>
                    <td className="px-4 py-4 rounded-r-xl border-y border-r border-gray-100 text-right relative">
                      <button
                        onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
                      >
                        <MoreVertical size={18} />
                      </button>

                      <AnimatePresence>
                        {activeDropdownId === item.id && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setActiveDropdownId(null)} />
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              className="absolute right-4 top-12 w-40 bg-white border border-gray-200 rounded-xl shadow-xl z-20 p-1 overflow-hidden"
                            >
                              <button
                                onClick={() => openActionModal(item.id, 'APPROVE')}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              >
                                <CheckCircle2 size={14} /> Approve
                              </button>
                              <button
                                onClick={() => openActionModal(item.id, 'DECLINE')}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors border-t border-gray-50"
                              >
                                <XCircle size={14} /> Decline
                              </button>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Dynamic Pagination Footer Control Elements */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-6">
            <p className="text-xs font-medium text-gray-500">
              Showing <span className="font-bold text-gray-800">{approvals.length}</span> of{" "}
              <span className="font-bold text-gray-800">{activeTab === 'all' ? allCount : myCount}</span> entries
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-gray-700 px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Decision Context Modal Backdrop Overlay */}
      <AnimatePresence>
        {modalConfig.isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-100"
              onClick={() => {
                if (!isSubmitting) setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' });
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 m-auto w-[90%] max-w-md h-fit bg-white rounded-2xl shadow-2xl z-110 p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {modalConfig.type === 'APPROVE' ? 'Approve Project' : 'Decline Project'}
                </h3>
                <button
                  onClick={() => setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' })}
                  disabled={isSubmitting}
                  className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 disabled:opacity-50"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <textarea
                    rows={4}
                    value={modalConfig.reason}
                    disabled={isSubmitting}
                    onChange={(e) => setModalConfig(prev => ({ ...prev, reason: e.target.value }))}
                    placeholder="Enter reason for approval or decline"
                    className="w-full p-3 border border-gray-200 bg-gray-50 rounded-xl text-sm outline-none focus:border-blue-500 focus:bg-white transition-all resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' })}
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleStatusSubmit}
                    disabled={isSubmitting}
                    className={`flex-1 py-2.5 text-white rounded-xl text-xs font-bold transition-colors flex justify-center items-center gap-2 ${
                      modalConfig.type === 'APPROVE' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'
                    } disabled:opacity-70 disabled:cursor-not-allowed`}
                  >
                    {isSubmitting && <Loader2 size={14} className="animate-spin" />}
                    {isSubmitting ? 'Processing...' : 'Confirm Decision'}
                  </button>
                </div>
              </div> 
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ApprovalPage;