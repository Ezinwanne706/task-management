'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import CustomTable2 from '@/components/common/CustomTable2';
import { ApprovalRowActions } from '@/components/approval-page/ApprovalModal';
import { ApprovalStatusBadge, PriorityBadge } from '@/components/common/StatusBadge';
import { getApprovalGroupsbyIdAction } from '@/actions/approvalWorkflow/getApprovalWorkflow';

export interface ProjectApproval {
  id: string;
  projectName: string;
  createdBy: string;
  departmentName: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  approvalStatus: 'PENDING' | 'APPROVED' | 'DECLINED';
  approvedBy: string | null;
  declinedBy: string | null;
  reason?: string;
  entityId: string;
  entityType: 'PROJECT' | 'CHANGE_REQUEST' | 'TASK';
  approvalGroupId: string;
  level?: number;
}

interface ApprovalTableProps {
  data: ProjectApproval[];
  isLoading: boolean;
  onApprove: (entityId: string) => void;
  onDecline: (entityId: string) => void;
  resolvingApprovalIds: Set<string>;
  canActOnApproval: (item: ProjectApproval) => boolean;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

/**
 * Map priority to PriorityBadge priority
 */
const mapPriorityToBadge = (priority: string): 'LOW' | 'MID' | 'HIGH' => {
  switch (priority) {
    case 'HIGH':
      return 'HIGH';
    case 'MEDIUM':
      return 'MID';
    case 'LOW':
      return 'LOW';
    default:
      return 'LOW';
  }
};

/**
 * ApprovalTable Component
 * Displays approval records in a CustomTable2 with actions
 */
export default function ApprovalTable({
  data,
  isLoading,
  onApprove,
  onDecline,
  resolvingApprovalIds,
  canActOnApproval,
  currentPage,
  totalPages,
  onPageChange,
}: ApprovalTableProps) {
  // State to store approval group details
  const [approvalGroups, setApprovalGroups] = useState<Map<string, any>>(new Map());
  const [loadingGroups, setLoadingGroups] = useState(false);

  // Fetch approval group details for all unique approvalGroupIds
  useEffect(() => {
    const fetchApprovalGroups = async () => {
      const uniqueGroupIds = Array.from(new Set(data.map(item => item.approvalGroupId).filter(Boolean)));
      
      if (uniqueGroupIds.length === 0) return;

      setLoadingGroups(true);
      try {
        const groupsMap = new Map(approvalGroups);
        
        for (const groupId of uniqueGroupIds) {
          // Skip if already fetched
          if (groupsMap.has(groupId)) continue;

          const response = await getApprovalGroupsbyIdAction({ id: groupId });
          
          if (response.success && response.data) {
            const groupData = Array.isArray(response.data) ? response.data[0] : response.data;
            groupsMap.set(groupId, {
              name: groupData?.approvalGroupName || groupData?.name || 'Unknown Group',
              defaultApproverId: groupData?.defaultApproverId,
              members: groupData?.members || [],
            });
          }
        }
        
        setApprovalGroups(groupsMap);
      } catch (error) {
        console.error('Error fetching approval groups:', error);
      } finally {
        setLoadingGroups(false);
      }
    };

    fetchApprovalGroups();
  }, [data]);

  const columns = [
    {
      key: 'projectName' as const,
      header: 'Entity Name',
      render: (_value: any, item: ProjectApproval) => (
        <div className="font-bold text-gray-900">{item.projectName}</div>
      ),
      cellClassName: 'max-w-xs truncate',
    },
    {
      key: 'entityType' as const,
      header: 'Type',
      render: (_value: any, item: ProjectApproval) => (
        <span className="text-xs font-semibold text-gray-600">{item.entityType}</span>
      ),
      cellClassName: 'text-gray-600 font-medium',
    },
    {
      key: 'priority' as const,
      header: 'Priority',
      render: (_value: any, item: ProjectApproval) => (
        <PriorityBadge priority={mapPriorityToBadge(item.priority)} />
      ),
    },
    {
      key: 'approvalStatus' as const,
      header: 'Status',
      render: (_value: any, item: ProjectApproval) => (
        <ApprovalStatusBadge status={item.approvalStatus} />
      ),
    },
    {
      key: 'approvedBy' as const,
      header: 'Reviewed By',
      render: (_value: any, item: ProjectApproval) =>
        item.approvedBy || '-',
      cellClassName: 'text-xs text-gray-500 font-medium italic',
    },
    {
      key: 'level' as const,
      header: 'Level',
      render: (_value: any, item: ProjectApproval) =>
        item.level ? `Level ${item.level}` : '-',
      cellClassName: 'text-center text-xs font-semibold text-gray-600',
    },
    {
      key: 'approvalGroupId' as const,
      header: 'Approval Group',
      render: (_value: any, item: ProjectApproval) => {
        const groupName = approvalGroups.get(item.approvalGroupId)?.name || 'Loading...';
        
        return (
          <Link
            href={`/dashboard/approvalWorkflow`}
            className="text-gray-600 hover:text-gray-800 hover:underline font-medium text-sm transition-colors"
            title={`View members of ${groupName}`}
          >
            {groupName}
          </Link>
        );
      },
      cellClassName: 'text-left',
    },
    {
      header: 'Actions',
      headerClassName: 'text-right w-20',
      cellClassName: 'text-right',
      render: (_value: any, item: ProjectApproval) => {
        const canAct = canActOnApproval(item);
        const itemLevel = item.level ?? 0;
        const lowerLevelPending = data.some(
          (approval) =>
            approval.entityId === item.entityId &&
            approval.level !== undefined &&
            approval.level < itemLevel &&
            approval.approvalStatus === 'PENDING'
        );

        return (
          <div className="flex justify-end">
            {item.approvalStatus === 'PENDING' && (
              <ApprovalRowActions
                onApprove={() => onApprove(item.entityId)}
                onDecline={() => onDecline(item.entityId)}
                isLoading={resolvingApprovalIds.has(item.entityId)}
                isDisabled={!canAct}
                disabledReason={
                  lowerLevelPending
                    ? 'Lower approval levels must be approved first'
                    : undefined
                }
              />
            )}
          </div>
        );
      },
    },
  ];

  return (
    <CustomTable2<ProjectApproval>
      columns={columns}
      data={data}
      rowKey={(item) =>
        String(item.id || `${item.entityId}-${item.level ?? "x"}-${item.approvalGroupId ?? ""}`)
      }
      loading={isLoading || loadingGroups}
      emptyMessage="No approvals matching criteria."
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={onPageChange}
    />
  );
}