'use client';

import React from 'react';
import CustomTable2 from '@/components/common/CustomTable2';
import { ApprovalRowActions } from './ApprovalModal';
import { ApprovalStatusBadge, PriorityBadge } from '@/components/common/StatusBadge';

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
      rowKey={(item) => item.entityId}
      loading={isLoading}
      emptyMessage="No approvals matching criteria."
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={onPageChange}
    />
  );
}