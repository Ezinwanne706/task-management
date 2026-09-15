'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/ui/toast';
import { getUsersAction, User } from '@/actions/users/getAllUsers';
import { getApprovals, getApprovalEntityId } from '@/actions/approvalController/getApprovalIds';
import ApprovalModal from '@/components/approval-page/ApprovalModal';
import ApprovalTable, { ProjectApproval} from '@/components/approval-page/ApprovalTable';


const ApprovalPage = () => {
  const { showToast } = useToast();

  // State: Data
  const [approvals, setApprovals] = useState<ProjectApproval[]>([]);
  const [users, setUsers] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [allCount, setAllCount] = useState<number>(0);
  const [typeCounts, setTypeCounts] = useState({ ALL: 0, PROJECT: 0, CHANGE_REQUEST: 0 });
  const [approvalType, setApprovalType] = useState<'ALL' | 'PROJECT' | 'CHANGE_REQUEST'>('ALL');

  // State: Loading indicators
  const [resolvingApprovalIds, setResolvingApprovalIds] = useState<Set<string>>(
    new Set()
  );

  // Constants
  const PAGE_SIZE = 10;

  // State: Modal configuration
  const [modalConfig, setModalConfig] = useState<{
    isOpen: boolean;
    type: 'APPROVE' | 'DECLINE' | null;
    targetItemId: string | null;
    entityId: string | null;
    reason: string;
  }>({
    isOpen: false,
    type: null,
    targetItemId: null,
    entityId: null,
    reason: '',
  });


  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, approvalType]);

  /**
   * Fetch counts for all approval types
   */
  const fetchTypeCounts = useCallback(async () => {
    try {
      const [allRes, projectRes, changeRequestRes] = await Promise.all([
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          search: searchTerm || undefined,
        }),
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          search: searchTerm || undefined,
          entityType: 'PROJECT',
        }),
        getApprovals({
          currentPage: 1,
          pageSize: 1,
          search: searchTerm || undefined,
          entityType: 'CHANGE_REQUEST',
        }),
      ]);

      setTypeCounts({
        ALL: allRes.total || 0,
        PROJECT: projectRes.total || 0,
        CHANGE_REQUEST: changeRequestRes.total || 0,
      });
    } catch (err) {
      console.error('Error fetching type counts:', err);
    }
  }, [searchTerm]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch users first to build userId -> userName map
      const usersRes = await getUsersAction({ pageSize: 100 });
      const userMap = new Map<string, string>();
      if (usersRes?.success) {
        usersRes.data.forEach((user: User) => {
          userMap.set(user.id, `${user.firstName} ${user.lastName}`);
        });
        setUsers(userMap);
      }

      // Fetch approvals for current filter
      const approvalsRes = await getApprovals({
        currentPage: currentPage,
        pageSize: PAGE_SIZE,
        search: searchTerm || undefined,
        entityType: approvalType === 'ALL' ? undefined : approvalType,
      });

      if (approvalsRes.success && Array.isArray(approvalsRes.data)) {
        const mappedApprovals: ProjectApproval[] = approvalsRes.data.map(
          (approval: any) => {
            // Use userMap from current fetch, not stale users state
            const reviewerName = approval.userId
              ? userMap.get(approval.userId) || null
              : null;

            return {
              id: approval.id,
              projectName: approval.entityName || 'Untitled',
              createdBy: approval.createdByName || 'Unknown',
              departmentName: approval.departmentName || 'General',
              priority: approval.priority || 'MEDIUM',
              approvalStatus: approval.approvalStatus || 'PENDING',
              approvedBy: reviewerName,
              declinedBy: reviewerName,
              reason: approval.comment || '',
              entityId: approval.entityId,
              entityType: approval.entityType,
              approvalGroupId: approval.approvalGroupId,
              level: approval.level,
            };
          }
        );

        setApprovals(mappedApprovals);
        setAllCount(approvalsRes.total || mappedApprovals.length);
        setTotalPages(
          Math.ceil(
            (approvalsRes.total || mappedApprovals.length) / PAGE_SIZE
          ) || 1
        );
      }
    } catch (err) {
      console.error('Approval load error:', err);
      showToast('Failed to load approvals.', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, approvalType, showToast]);

  /**
   * Fetch type counts when component mounts or search changes
   */
  useEffect(() => {
    fetchTypeCounts();
  }, [fetchTypeCounts]);

  /**
   * Load approvals on component mount and when filters change
   */
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /**
   * Resolve approval ID from entity ID using REPORTING API
   */
  const resolveApprovalId = async (
    entityId: string,
    type: 'APPROVE' | 'DECLINE'
  ) => {
    setResolvingApprovalIds((prev) => new Set([...prev, entityId]));

    try {
      const response = await getApprovalEntityId({
        entityId: entityId,
      });

      console.log('❌ DEBUG getApprovalEntityId response:', {
        success: response.success,
        data: response.data,
        error: response.error,
        fullResponse: response,
      });

      if (response.success && response.data) {
        const approvalDataArray = Array.isArray(response.data)
          ? response.data
          : [response.data];

        console.log('🔍 DEBUG all approvals returned:', approvalDataArray);

        const pendingApprovals = approvalDataArray.filter(
          (a: any) => a.approvalStatus === 'PENDING'
        );

        console.log('🔍 DEBUG pending approvals:', pendingApprovals);

        const approvalData = pendingApprovals.sort(
          (a: any, b: any) => (a.level || 999) - (b.level || 999)
        )[0];

        console.log(
          '🔍 DEBUG sorted by level:',
          pendingApprovals.sort(
            (a: any, b: any) => (a.level || 999) - (b.level || 999)
          )
        );
        console.log(
          '🔍 DEBUG selected approval:',
          approvalData,
          'Level:',
          approvalData?.level
        );

        const approvalId = approvalData?.id;
        console.log(
          '🔍 DEBUG approvalId extracted:',
          approvalId,
          'Level:',
          approvalData?.level
        );

        if (approvalId) {
          console.log('✅ RESOLVED APPROVAL ID:', {
            entityId,
            approvalId,
            type,
          });

          setModalConfig({
            isOpen: true,
            type,
            targetItemId: approvalId,
            entityId: entityId,
            reason: '',
          });
        } else {
          console.error('❌ DEBUG No approvalId found in:', approvalData);
          showToast('Could not resolve approval ID. Please try again.', 'error');
        }
      } else {
        console.error('❌ DEBUG Response not successful:', response);
        showToast('Failed to resolve approval details.', 'error');
      }
    } catch (err) {
      console.error('❌ DEBUG Error resolving approval ID:', err);
      showToast('Failed to resolve approval ID.', 'error');
    } finally {
      setResolvingApprovalIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(entityId);
        return newSet;
      });
    }
  };

  /**
   * Handle action modal opening
   */
  const openActionModal = (entityId: string, type: 'APPROVE' | 'DECLINE') => {
    resolveApprovalId(entityId, type);
  };

  /**
   * Check if an approval can be acted on
   */
  const canActOnApproval = (item: ProjectApproval): boolean => {
    if (!item.level) return true;

    const sameEntityApprovals = approvals.filter(
      (approval) => approval.entityId === item.entityId
    );

    const hasLowerLevelPending = sameEntityApprovals.some(
      (approval) =>
        approval.level !== undefined &&
        approval.level < (item.level ?? 0) &&
        approval.approvalStatus === 'PENDING'
    );

    return !hasLowerLevelPending;
  };

  /**
   * Handle approval/decline success
   */
  const handleApprovalSuccess = () => {
    fetchData();
    fetchTypeCounts();
  };

  /**
   * Type filter button component
   */
  const TypeFilterButton = ({
    label,
    type,
    count,
  }: {
    label: string;
    type: 'ALL' | 'PROJECT' | 'CHANGE_REQUEST';
    count: number;
  }) => (
    <button
      onClick={() => setApprovalType(type)}
      className={`pb-3 px-4 text-sm font-bold relative flex items-center gap-2 border-b-2 transition-colors ${
        approvalType === type
          ? 'text-blue-600 border-blue-600'
          : 'text-gray-600 border-transparent hover:text-gray-800'
      }`}
    >
      <span>{label}</span>
      {approvalType === type && (
        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="bg-[#F9FAFB] min-h-screen w-full flex flex-col items-stretch overflow-x-hidden">
      {/* Header */}
      <header className="w-full px-4 pt-6 sm:px-6 md:px-8 xl:px-12 2xl:px-16 pb-4">
        <div className="w-full space-y-6">
          <h1 className="text-2xl md:text-[28px] font-bold text-gray-800 tracking-tight">
            Approvals
          </h1>

          {/* Filter Tabs & Search Row */}
          <div className="flex flex-col gap-4">
            {/* Type Filters */}
            <div className="flex gap-6 border-b border-gray-100">
              <TypeFilterButton label="All Approvals" type="ALL" count={typeCounts.ALL} />
              <TypeFilterButton label="Project" type="PROJECT" count={typeCounts.PROJECT} />
              <TypeFilterButton label="Change Request" type="CHANGE_REQUEST" count={typeCounts.CHANGE_REQUEST} />
            </div>

            {/* Search */}
            <div className="w-full sm:w-80">
              <input
                type="text"
                placeholder="Search by entity name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 text-gray-900 text-sm"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Table Section */}
      <main className="w-full px-4 py-6 sm:px-6 md:px-8 xl:px-12 2xl:px-16 flex-1">

      {/* Table */}
      <ApprovalTable
        data={approvals}
        isLoading={loading}
        onApprove={(entityId) => openActionModal(entityId, 'APPROVE')}
        onDecline={(entityId) => openActionModal(entityId, 'DECLINE')}
        resolvingApprovalIds={resolvingApprovalIds}
        canActOnApproval={canActOnApproval}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
      </main>

      {/* Modal */}
      <ApprovalModal
        isOpen={modalConfig.isOpen}
        type={modalConfig.type}
        targetItemId={modalConfig.targetItemId}
        entityId={modalConfig.entityId}
        onClose={() =>
          setModalConfig({
            isOpen: false,
            type: null,
            targetItemId: null,
            entityId: null,
            reason: '',
          })
        }
        onSuccess={handleApprovalSuccess}
      />
    </div>
  );
};

export default ApprovalPage;