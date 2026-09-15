'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  X, ChevronLeft, ChevronRight, Loader2, Trash2, 
  AlertTriangle, MoreVertical, UserCog, ShieldAlert, ShieldCheck
} from 'lucide-react';
import ProfileOverview from '@/components/team-leads/LeadsDetails/ProfileOverview';
import Performance from '@/components/team-leads/LeadsDetails/Performance';
import LeadsWorkspace from '@/components/team-leads/LeadsDetails/LeadsWorkspace/LeadsWorkspace';
import Tasks from '@/components/team-leads/LeadsDetails/Tasks';
import { useToast } from '@/components/ui/toast'; 
import { getOneUserAction } from '@/actions/users/getOneUser'; 
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { deleteUser } from '@/actions/users/deleteUser';
import { changeUserRole } from '@/actions/roles/changeUserRole'; 

// --- Custom Imported Actions ---
import { suspendActivateUser} from '@/actions/users/suspendActivateUser';
import {unsuspendUser} from '@/actions/users/unsuspendUser';

// --- Suspension Reason Modal ---
const SuspensionModal = ({ 
  isOpen, 
  onClose, 
  isSuspended, 
  userName, 
  onConfirm, 
  isProcessing 
}: any) => {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (isOpen) setReason('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    onConfirm(reason);
  };

  return (
    <div className="fixed inset-0 z-[1001] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            {isSuspended ? (
              <ShieldCheck className="text-green-600 w-5 h-5" />
            ) : (
              <ShieldAlert className="text-amber-600 w-5 h-5" />
            )}
            <h3 className="text-lg font-bold text-gray-900">
              {isSuspended ? 'Unsuspend User' : 'Suspend User'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20}/>
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Please provide a valid administrative reason to {isSuspended ? 'unsuspend' : 'suspend'}{' '}
          <span className="font-bold text-gray-800">{userName}</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Reason</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={`Type reason for ${isSuspended ? 'unsuspension' : 'suspension'}...`}
              className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              onClick={onClose} 
              disabled={isProcessing}
              className="flex-1 px-4 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isProcessing || !reason.trim()}
              className={`flex-1 px-4 py-2.5 text-sm font-bold text-white rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md ${
                isSuspended 
                  ? 'bg-green-600 hover:bg-green-700 shadow-green-100' 
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-100'
              }`}
            >
              {isProcessing ? (
                <Loader2 size={16} className="animate-spin" />
              ) : isSuspended ? (
                'Confirm Unsuspend'
              ) : (
                'Confirm Suspend'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const RoleChangeModal = ({ 
  isOpen, 
  onClose, 
  userName, 
  currentRoleId, 
  currentRoleName,
  roles, 
  userId, 
  orgId,
  showToast, 
  onSuccess 
}: any) => {
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedRoleId(currentRoleId || '');
    }
  }, [isOpen, currentRoleId]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!selectedRoleId || selectedRoleId === currentRoleId) {
      onClose();
      return;
    }

    setIsUpdating(true);
    try {
      await changeUserRole({
        userId: userId,
        oldRoleId: currentRoleId,
        newRoleId: selectedRoleId,
        orgId: orgId
      });
      
      showToast('User role updated successfully', 'success');
      onSuccess(); 
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Failed to update role', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-900">Change User Role</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20}/>
          </button>
        </div>
        
        <div className="space-y-4 text-left">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">User</label>
            <p className="text-gray-900 font-medium">{userName}</p>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Current Role</label>
            <p className="text-sm text-gray-700 font-semibold bg-gray-50 p-2 rounded-lg mt-1 border border-gray-100">
              {currentRoleName?.replace(/_/g, ' ')}
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">New Role</label>
            <select 
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            >
              {roles.map((role: any) => (
                <option key={role.id} value={role.id}>
                  {role.name.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button 
            onClick={onClose} 
            className="flex-1 px-4 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={isUpdating}
            className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-100"
          >
            {isUpdating ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, isDeleting, userName }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 text-center">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
          <AlertTriangle className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="text-lg font-bold text-gray-900">Delete User?</h3>
        <p className="text-sm text-gray-500 mt-2">
          Are you sure you want to delete <span className="font-bold text-gray-800">{userName}</span>? This action cannot be undone.
        </p>
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} disabled={isDeleting} className="flex-1 px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={isDeleting} className="flex-1 px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 flex items-center justify-center gap-2">
            {isDeleting ? <Loader2 size={14} className="animate-spin" /> : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

type ViewType = 'details' | 'profile' | 'tasks'|  'workspaces' | 'team'  |'performance' ;
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface LeadsDetailsProps {
  leadId: string; 
  onClose: () => void;
  roles: any[]; 
  setCurrentView?: (view: string) => void;
}

const LeadsDetails: React.FC<LeadsDetailsProps> = ({ leadId, onClose, roles }) => {
  const [lead, setLead] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>('profile');
  const [history, setHistory] = useState<ViewType[]>(['profile']);
  const [historyIndex, setHistoryIndex] = useState(0);
  
  // Modal & Menu States
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isSuspensionModalOpen, setIsSuspensionModalOpen] = useState(false);
  
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSuspensionProcessing, setIsSuspensionProcessing] = useState(false);
  
  const { showToast } = useToast();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchUserDetails = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    setError(null);

    try {
      const [userRes, deptRes, tasksRes] = await Promise.all([
        getOneUserAction(leadId),
        getDepartmentsAction({ pageSize: 100 }),
        getTasksAction({ assigneeId: leadId, pageSize: 100 }) 
      ]);

      if (userRes.success && userRes.data) {
        const userData = userRes.data;
        const roleData = roles.find((r) => r.id === userData.roleId);
        const roleName = roleData ? roleData.name : 'Staff Member';
        const departments = deptRes.success ? deptRes.data : [];
        const deptData = departments.find((d: any) => 
            String(d.id) === String(userData.departmentId) || 
            String(d.departmentId) === String(userData.departmentId)
        );
        const departmentName = deptData ? (deptData.name || deptData.departmentName) : 'General';
        const tasks = tasksRes.success ? (tasksRes.data?.tasks || tasksRes.data || []) : [];
        const completedCount = tasks.filter((t: any) => 
            ['DONE', 'COMPLETED'].includes(t.taskStatus?.toUpperCase())
        ).length;

        // Check user restriction/suspension state dynamically based on API attributes
        const isUserSuspended = userData.isSuspended || userData.status === 'SUSPENDED';

        setLead({
          ...userData,
          name: `${userData.firstName || ''} ${userData.lastName || ''}`,
          roleName: roleName,
          roleId: userData.roleId, 
          organizationId: userData.organizationId, 
          department: departmentName, 
          points: completedCount * 2, 
          isSuspended: isUserSuspended,
          image: userData.profileImage || `https://ui-avatars.com/api/?name=${userData.firstName}+${userData.lastName}&background=random`
        });
      } else {
        setError(userRes.message || 'User profile not found');
        showToast(userRes.message || 'Failed to load profile', 'error');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, [leadId, roles, showToast]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    setIsDeleteModalOpen(false);
    onClose(); 
    
    try {
      await deleteUser(leadId);
      showToast('User deleted successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete user.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSuspensionToggle = async (reason: string) => {
    setIsSuspensionProcessing(true);
    try {
      if (lead?.isSuspended) {
        await unsuspendUser({ userId: leadId, reason });
        showToast('User has been successfully unsuspended', 'success');
      } else {
        await suspendActivateUser({ userId: leadId, reason });
        showToast('User has been successfully suspended', 'success');
      }
      setIsSuspensionModalOpen(false);
      fetchUserDetails();
    } catch (err: any) {
      showToast(err.message || 'Failed to update user status profile', 'error');
    } finally {
      setIsSuspensionProcessing(false);
    }
  };

  const handleViewChange: SetCurrentView = (value) => {
    const nextView = typeof value === 'function' 
      ? (value as any)(currentView) 
      : value;
    if (nextView === currentView) return;
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, nextView]);
    setHistoryIndex(newHistory.length);
    setCurrentView(nextView);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setCurrentView(history[prevIndex]);
    } else {
      onClose(); 
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setCurrentView(history[nextIndex]);
    }
  };

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center p-10 gap-3">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">Loading Profile...</p>
    </div>
  );
  
  if (error) return (
    <div className="p-10 text-center">
      <p className="text-red-500 font-bold mb-4">{error}</p>
      <button onClick={onClose} className="text-blue-600 underline text-sm">Close Panel</button>
    </div>
  );

  const orderedTabs: { key: ViewType; label: string }[] = [
    { key: 'profile', label: 'Profile Overview' },
    { key: 'tasks', label: 'Tasks' },
    { key: 'workspaces', label: 'Workspaces' },
    { key: 'performance', label: 'Performance' },
  ];

  return (
    <div className="w-full bg-white h-full overflow-y-auto relative">
      <DeleteConfirmationModal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        userName={lead?.name}
      />

      <RoleChangeModal 
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        userName={lead?.name}
        currentRoleId={lead?.roleId}
        currentRoleName={lead?.roleName}
        roles={roles}
        userId={leadId}
        orgId={lead?.organizationId}
        showToast={showToast}
        onSuccess={fetchUserDetails}
      />

      <SuspensionModal
        isOpen={isSuspensionModalOpen}
        onClose={() => setIsSuspensionModalOpen(false)}
        isSuspended={lead?.isSuspended}
        userName={lead?.name}
        onConfirm={handleSuspensionToggle}
        isProcessing={isSuspensionProcessing}
      />

      <div className="pt-2 px-4 md:px-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button onClick={goBack} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-900 transition-colors">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button 
                onClick={goForward} 
                disabled={historyIndex >= history.length - 1}
                className={`p-1 rounded transition-colors ${
                  historyIndex < history.length - 1 
                  ? 'text-gray-400 hover:text-gray-900 hover:bg-gray-100' 
                  : 'text-gray-200 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex items-center gap-2 text-sm">
              <span onClick={onClose} className="text-gray-400 cursor-pointer hover:text-gray-600">Team Leads</span>
              <span className="text-gray-300">/</span>
              <span className="text-gray-900 font-medium capitalize">{lead?.name}</span>
            </nav>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-100 rounded-full transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col items-center text-center md:flex-row md:items-center md:text-left gap-4 mb-4 w-full">
          <div className="relative w-20 h-20 md:w-16 md:h-16 shrink-0">
            <div className="w-full h-full rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl uppercase">
              {lead?.firstName?.[0]}{lead?.lastName?.[0]}
            </div>
            {lead?.isSuspended && (
              <span className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-1 border-2 border-white shadow-sm" title="Suspended">
                <ShieldAlert size={14} />
              </span>
            )}
          </div>

          <div className="flex flex-1 items-center justify-between w-full">
            <div className="flex flex-col items-center md:items-start">
              <div className="flex items-center gap-2">
                <h3 className="text-xl md:text-xl font-bold text-gray-900 leading-tight capitalize">
                  {lead?.name}
                </h3>
                {lead?.isSuspended && (
                  <span className="bg-amber-50 text-amber-700 text-[10px] font-black px-2 py-0.5 rounded-md uppercase border border-amber-200/60 tracking-wider">
                    Suspended
                  </span>
                )}
              </div>
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-2 text-gray-500 text-xs md:text-sm mt-1">
                <span className="uppercase">{lead?.roleName?.replace(/_/g, ' ')}</span>
                <span className="text-gray-300">•</span>
                <span className="uppercase">{lead?.department}</span>
                <span className="text-gray-300">•</span>
                <div className="flex items-center">
                  <img src="/Group 598.svg" alt="pts" className="w-3 h-3 mr-1" />
                  <span className="font-bold text-gray-700">{lead?.points} points</span>
                </div>
              </div>
            </div>

            {/* ACTION DROPDOWN */}
            <div className="relative" ref={menuRef}>
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2.5 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-xl transition-all border border-gray-200 shadow-sm"
              >
                <MoreVertical size={18} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-2xl shadow-xl z-[100] py-2 animate-in slide-in-from-top-2 duration-200">
                  <button 
                    onClick={() => { setIsRoleModalOpen(true); setIsMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <UserCog size={16} className="text-blue-500" />
                    Change User Role
                  </button>

                  {/* Suspension toggle option based on current user state */}
                  <button 
                    onClick={() => { setIsSuspensionModalOpen(true); setIsMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                      lead?.isSuspended 
                        ? 'text-green-600 hover:bg-green-50' 
                        : 'text-amber-600 hover:bg-amber-50'
                    }`}
                  >
                    {lead?.isSuspended ? (
                      <>
                        <ShieldCheck size={16} className="text-green-500" />
                        Unsuspend User
                      </>
                    ) : (
                      <>
                        <ShieldAlert size={16} className="text-amber-500" />
                        Suspend User
                      </>
                    )}
                  </button>

                  <div className="h-px bg-gray-100 my-1 mx-2"></div>
                  
                  <button 
                    onClick={() => { setIsDeleteModalOpen(true); setIsMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={16} />
                    Delete User
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-start border-b border-gray-200 w-full overflow-hidden">
          <div className="flex items-center gap-x-0.5 sm:gap-x-2"> 
            {orderedTabs.map((tab) => (
                <button
                    key={tab.key}
                    onClick={() => handleViewChange(tab.key)}
                    className={`px-3 py-2 transition-colors text-xs md:text-sm font-semibold border-b-2 whitespace-nowrap ${
                        currentView === tab.key ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-blue-600'
                    }`}
                >{tab.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {currentView === 'profile' && <ProfileOverview lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {currentView === 'tasks' && (<Tasks assigneeID={lead?.id} userName={lead?.name} onClose={() => {}} setCurrentView={handleViewChange} />)}
        {currentView === 'workspaces' && <LeadsWorkspace lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {currentView === 'performance' && <Performance lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
      </div>
    </div>
  );
};

export default LeadsDetails;