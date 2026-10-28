"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import CustomTable2 from "@/components/common/CustomTable2";
import { ApprovalRowActions } from "./ApprovalModal";
import {
  ApprovalStatusBadge,
  PriorityBadge,
} from "@/components/common/StatusBadge";
import { getApprovalGroupsbyIdAction } from "@/actions/approvalWorkflow/getApprovalWorkflow";

export interface ProjectApproval {
  id: string;
  projectName: string;
  createdBy: string;
  departmentName: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  approvalStatus: "PENDING" | "APPROVED" | "DECLINED";
  approvedBy: string | null;
  declinedBy: string | null;
  reason?: string;
  entityId: string;
  entityType: "PROJECT" | "CHANGE_REQUEST" | "TASK";
  approvalGroupId: string;
  level?: number;
}

interface ApprovalGroupData {
  name: string;
  defaultApproverId?: string;
  members?: unknown[];
}

/** Shape returned by getApprovalGroupsbyIdAction */
interface ApprovalGroupApiItem {
  approvalGroupName?: string;
  name?: string;
  defaultApproverId?: string;
  members?: unknown[];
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

const mapPriorityToBadge = (priority: string): "LOW" | "MID" | "HIGH" => {
  switch (priority) {
    case "HIGH":
      return "HIGH";
    case "MEDIUM":
      return "MID";
    case "LOW":
      return "LOW";
    default:
      return "LOW";
  }
};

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
  const [approvalGroups, setApprovalGroups] = useState<
    Record<string, ApprovalGroupData>
  >({});
  const [loadingGroups, setLoadingGroups] = useState(false);

  useEffect(() => {
    const fetchApprovalGroups = async () => {
      const uniqueGroupIds = Array.from(
        new Set(
          data.map((item) => item.approvalGroupId).filter(Boolean) as string[],
        ),
      );

      const idsToFetch = uniqueGroupIds.filter((id) => !approvalGroups[id]);
      if (idsToFetch.length === 0) return;

      setLoadingGroups(true);
      try {
        const fetchPromises = idsToFetch.map(async (groupId) => {
          try {
            const response = await getApprovalGroupsbyIdAction({
              id: groupId,
            });
            if (response.success && response.data) {
              const raw = response.data as
                | ApprovalGroupApiItem
                | ApprovalGroupApiItem[];
              const groupData: ApprovalGroupApiItem | undefined = Array.isArray(
                raw,
              )
                ? raw[0]
                : raw;

              return {
                id: groupId,
                name:
                  groupData?.approvalGroupName ||
                  groupData?.name ||
                  "Unknown Group",
                defaultApproverId: groupData?.defaultApproverId,
                members: groupData?.members || [],
              };
            }
          } catch {
            // Silently fail individual fetches
          }
          return { id: groupId, name: "Unknown Group" };
        });

        const results = await Promise.all(fetchPromises);

        setApprovalGroups((prev) => {
          const updates: Record<string, ApprovalGroupData> = {};
          results.forEach((res) => {
            updates[res.id] = {
              name: res.name,
              defaultApproverId: res.defaultApproverId,
              members: res.members,
            };
          });
          return { ...prev, ...updates };
        });
      } finally {
        setLoadingGroups(false);
      }
    };

    fetchApprovalGroups();
  }, [data]);

  const columns = [
    {
      key: "projectName" as const,
      header: "Entity Name",
      render: (_value: unknown, item: ProjectApproval) => (
        <div className="font-bold text-[var(--pt-text)]">
          {item.projectName}
        </div>
      ),
      cellClassName: "max-w-xs truncate",
    },
    {
      key: "entityType" as const,
      header: "Type",
      render: (_value: unknown, item: ProjectApproval) => (
        <span className="text-xs font-semibold text-[var(--pt-muted)]">
          {item.entityType}
        </span>
      ),
      cellClassName: "text-[var(--pt-muted)] font-medium",
    },
    {
      key: "priority" as const,
      header: "Priority",
      render: (_value: unknown, item: ProjectApproval) => (
        <PriorityBadge priority={mapPriorityToBadge(item.priority)} />
      ),
    },
    {
      key: "approvalStatus" as const,
      header: "Status",
      render: (_value: unknown, item: ProjectApproval) => (
        <ApprovalStatusBadge status={item.approvalStatus} />
      ),
    },
    {
      key: "approvedBy" as const,
      header: "Reviewed By",
      render: (_value: unknown, item: ProjectApproval) =>
        item.approvedBy || "-",
      cellClassName: "text-xs text-[var(--pt-muted)] font-medium italic",
    },
    {
      key: "level" as const,
      header: "Level",
      render: (_value: unknown, item: ProjectApproval) =>
        item.level ? `Level ${item.level}` : "-",
      cellClassName: "text-center text-xs font-semibold text-[var(--pt-muted)]",
    },
    {
      key: "approvalGroupId" as const,
      header: "Approval Group",
      render: (_value: unknown, item: ProjectApproval) => {
        const groupName =
          approvalGroups[item.approvalGroupId]?.name || "Loading...";

        return (
          <Link
            href={`/dashboard/approvalWorkflow`}
            className="text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-accent)] hover:underline font-medium text-sm"
            title={`View members of ${groupName}`}
          >
            {groupName}
          </Link>
        );
      },
      cellClassName: "text-left",
    },
    {
      header: "Actions",
      headerClassName: "text-right w-20",
      cellClassName: "text-right",
      render: (_value: unknown, item: ProjectApproval) => {
        const canAct = canActOnApproval(item);
        const itemLevel = item.level ?? 0;
        const lowerLevelPending = data.some(
          (approval) =>
            approval.entityId === item.entityId &&
            approval.level !== undefined &&
            approval.level < itemLevel &&
            approval.approvalStatus === "PENDING",
        );

        return (
          <div className="flex justify-end">
            {item.approvalStatus === "PENDING" && (
              <ApprovalRowActions
                onApprove={() => onApprove(item.entityId)}
                onDecline={() => onDecline(item.entityId)}
                isLoading={resolvingApprovalIds.has(item.entityId)}
                isDisabled={!canAct}
                disabledReason={
                  lowerLevelPending
                    ? "Lower approval levels must be approved first"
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
    <div className="w-full overflow-x-auto">
      <CustomTable2<ProjectApproval>
        columns={columns}
        data={data}
        rowKey={(item) => item.entityId}
        loading={isLoading || loadingGroups}
        emptyMessage="No approvals matching criteria."
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
}