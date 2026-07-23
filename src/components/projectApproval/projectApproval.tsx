'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, Loader2, MoreVertical, X, CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../ui/toast'; 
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
  const { showToast } = useToast(); 
  const ORGANIZATION_ID = realUser?.organizationId;

  const [approvals, setApprovals] = useState<ProjectApproval[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [allCount, setAllCount] = useState<number>(0);
  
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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const fetchData = useCallback(async () => {
    if (!ORGANIZATION_ID) return;
    setLoading(true);
    try {
      const projectFilters: any = {
        organizationId: ORGANIZATION_ID, 
        currentPage: currentPage, 
        pageSize: PAGE_SIZE,
        search: searchTerm || undefined
      };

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
        setAllCount(projectsRes.total || mappedApprovals.length);
        setTotalPages(Math.ceil((projectsRes.total || mappedApprovals.length) / PAGE_SIZE) || 1);
      }
    } catch (err) {
      console.error("Aggregation payload load error:", err);
      showToast("Failed to map user identities completely.", "error");
    } finally {
      setLoading(false);
    }
  }, [ORGANIZATION_ID, currentPage, searchTerm, showToast]);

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
      showToast("Please specify an operational review comment.", "error");
      return;
    }

    setIsSubmitting(true);

    try {
      const activeUserDisplayName = `${realUser?.fullName || ''}`.trim() || 'Current User';
      let response: any;
      
      if (type === 'APPROVE') {
        response = await approveProject(targetItemId, { reason });
      } else {
        response = await declineProject(targetItemId, { reason });
      }

      const isSuccess = response && (response.status === true || response.success === true || response.statusCode === 200 || response.statusCode === 201 || !response.status);

      if (isSuccess) {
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

        // TARGETING: Pulling the explicit custom status string directly from the backend response packet
        showToast(response?.message, "success");
        
        setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' });
        fetchData(); 
      } else {
        showToast(response?.message, "error");
      }

    } catch (error: any) {
      console.error("Status modification error:", error);
      showToast(error?.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F9FAFB] min-h-screen px-4 py-6 sm:p-6 md:p-8 xl:px-12 2xl:px-16 w-full flex flex-col items-stretch overflow-x-hidden">
      
      {/* Search Header Wrapper */}
      <div className="w-full mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Approvals</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage approvals of incoming projects.</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full py-2.5 pl-10 pr-4 text-sm border border-gray-200 rounded-xl bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Counter Header Border Alignment Layout */}
      <div className="w-full mb-6 flex gap-6 border-b border-gray-200">
        <div className="pb-3 text-sm font-bold text-blue-600 relative flex items-center gap-2">
          <span>All Approvals</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
            {allCount}
          </span>
          <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600" />
        </div>
      </div>

      {/* Main Container Content */}
      <div className="w-full bg-white border border-gray-100 rounded-2xl shadow-sm p-6 min-h-100 flex flex-col justify-between items-stretch">
        <div className="w-full overflow-x-auto">
          {loading ? (
            <div className="w-full flex items-center justify-center py-20">
              <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
          ) : approvals.length === 0 ? (
            <div className="w-full flex items-center justify-center py-20 text-center">
              <p className="text-gray-400 text-sm font-medium">No workspace approvals matching criteria rules.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-gray-400 text-[11px] font-bold uppercase tracking-wider border-b border-gray-50">
                  <th className="px-4 py-3 font-semibold">Project Title</th>
                  <th className="px-4 py-3 font-semibold">Created By</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Approved By</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {approvals.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors group">
                    <td className="px-4 py-4 text-sm max-w-xs truncate">
                      <div className="font-bold text-gray-900">{item.projectName}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 font-medium">
                      {item.createdBy}
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span className="text-gray-600 font-medium">
                        {item.departmentName}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        item.priority === 'HIGH' ? 'bg-red-50 text-red-600 border border-red-100' :
                        item.priority === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                        'bg-green-50 text-green-600 border border-green-100'
                      }`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-bold tracking-wide uppercase ${
                        item.approvalStatus === 'APPROVED' ? 'bg-green-50 text-green-700' :
                        item.approvalStatus === 'DECLINED' ? 'bg-red-50 text-red-700' :
                        'bg-amber-50 text-amber-700'
                      }`}>
                        {item.approvalStatus}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-500 font-medium italic">
                      {item.approvalStatus === 'APPROVED' ? (item.approvedBy || '-') : (item.declinedBy || '-')}
                    </td>
                    <td className="px-4 py-4 text-right relative">
                      <button
                        onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                        className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all"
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
                              className="absolute right-4 top-12 w-40 bg-white border border-gray-100 rounded-2xl shadow-xl z-20 p-1.5 overflow-hidden"
                            >
                              <button
                                onClick={() => openActionModal(item.id, 'APPROVE')}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-green-600 hover:bg-green-50 rounded-xl transition-colors"
                              >
                                <CheckCircle2 size={14} /> Approve
                              </button>
                              <button
                                onClick={() => openActionModal(item.id, 'DECLINE')}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors border-t border-gray-50"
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

        {/* Dynamic Pagination Control Elements */}
        {!loading && totalPages > 1 && (
          <div className="w-full flex items-center justify-between border-t border-gray-100 pt-4 mt-6">
            <p className="text-xs font-medium text-gray-400">
              Showing <span className="font-bold text-gray-700">{approvals.length}</span> of{" "}
              <span className="font-bold text-gray-700">{allCount}</span> entries
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-bold text-gray-700 px-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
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
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[150]"
              onClick={() => {
                if (!isSubmitting) setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' });
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 m-auto w-[90%] max-w-md h-fit bg-white rounded-2xl shadow-2xl z-[160] p-6"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {modalConfig.type === 'APPROVE' ? 'Approve Project' : 'Decline Project'}
                </h3>
                <button
                  onClick={() => setModalConfig({ isOpen: false, type: null, targetItemId: null, reason: '' })}
                  disabled={isSubmitting}
                  className="p-1 hover:bg-gray-100 rounded-xl text-gray-400 disabled:opacity-50 transition-colors"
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
                    className="w-full p-3 border border-gray-200 bg-gray-50 rounded-xl text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all resize-none disabled:opacity-60 disabled:cursor-not-allowed"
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