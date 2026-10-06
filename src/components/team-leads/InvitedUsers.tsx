'use client';

import React, { JSX, useState } from 'react';
import {
  Mail,
  MoreVertical,
  RefreshCw,
  Trash2,
  Clock,
  User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CustomTable, { Column } from '@/components/common/CustomTable2';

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

interface InvitedUsersTableProps {
  data: InviteItem[];
  loading: boolean;
  onUpdate: (invite: InviteItem) => void;
  onDelete: (invite: InviteItem) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onRefresh?: () => void;
}

function isPendingStatus(status: string): boolean {
  const s = (status || '').toUpperCase();
  return s === 'PENDING' || s === 'INVITED' || s === 'SENT';
}

function InviteRowActions({
  onUpdate,
  onDelete,
  canAct,
}: {
  onUpdate: () => void;
  onDelete: () => void;
  canAct: boolean;
}): JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="rounded-lg p-2 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)]"
        aria-label="Actions menu"
      >
        <MoreVertical size={18} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-10 z-20 w-48 overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xl"
            >
              <button
                type="button"
                disabled={!canAct}
                onClick={() => {
                  if (!canAct) return;
                  setOpen(false);
                  onUpdate();
                }}
                className={`flex w-full items-center gap-3 px-4 py-3 text-xs font-bold transition-colors ${
                  canAct
                    ? 'cursor-pointer text-[var(--pt-text)] hover:bg-[var(--pt-accent-soft)] hover:text-[var(--pt-accent)]'
                    : 'cursor-not-allowed bg-[var(--pt-surface-hover)] text-[var(--pt-muted)] opacity-60'
                }`}
              >
                <RefreshCw size={14} /> Update / Resend
              </button>
              <button
                type="button"
                disabled={!canAct}
                onClick={() => {
                  if (!canAct) return;
                  setOpen(false);
                  onDelete();
                }}
                className={`flex w-full items-center gap-3 border-t border-[var(--pt-border)] px-4 py-3 text-xs font-bold transition-colors ${
                  canAct
                    ? 'cursor-pointer text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30'
                    : 'cursor-not-allowed bg-[var(--pt-surface-hover)] text-[var(--pt-muted)] opacity-60'
                }`}
              >
                <Trash2 size={14} /> Delete Invite
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function InvitedUsersTable({
  data,
  loading,
  onUpdate,
  onDelete,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}: InvitedUsersTableProps): JSX.Element {
  const columns: Column<InviteItem>[] = [
    {
      key: 'user',
      header: 'User',
      render: (_value: unknown, invite: InviteItem) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--pt-surface-hover)] text-xs font-bold text-[var(--pt-muted)]">
            {invite.firstName?.[0]}
            {invite.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-bold capitalize text-[var(--pt-text)]">
              {invite.firstName} {invite.lastName}
            </p>
            <p className="text-[10px] font-bold uppercase text-[var(--pt-muted)]">
              {invite.userType?.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (_value: unknown, invite: InviteItem) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--pt-text)]">
            <Mail size={12} className="text-[var(--pt-accent)]" /> {invite.email}
          </div>
          <div className="pl-[18px] text-[10px] font-bold text-[var(--pt-muted)]">
            {invite.phoneNumber || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      key: 'invitedBy',
      header: 'Invited By',
      render: (_value: unknown, invite: InviteItem) => (
        <div
          className="flex cursor-help items-center gap-1.5 text-xs text-[var(--pt-muted)]"
          title={invite.createdBy}
        >
          <User size={12} className="shrink-0 text-[var(--pt-muted)]" />
          <span className="max-w-[80px] truncate font-medium italic">
            {invite.createdBy}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_value: unknown, invite: InviteItem) => (
        <span
          className={`rounded-md px-2 py-1 text-[10px] font-black uppercase ${
            invite.status === 'SUCCESSFUL'
              ? 'bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400'
              : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
          }`}
        >
          {invite.status}
        </span>
      ),
    },
    {
      key: 'dateTime',
      header: 'Date/Time',
      render: (_value: unknown, invite: InviteItem) => (
        <>
          <div className="text-xs font-medium text-[var(--pt-text)]">
            {new Date(invite.createdAt).toLocaleDateString()}
          </div>
          <div className="text-[10px] text-[var(--pt-muted)]">
            {new Date(invite.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </>
      ),
    },
    {
      key: 'expiry',
      header: 'Expiry',
      render: (_value: unknown, invite: InviteItem) => (
        <div className="flex items-center gap-1 text-[10px] font-bold text-red-400">
          <Clock size={12} />
          {new Date(invite.inviteExpiryTime).toLocaleDateString()}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (_value: unknown, invite: InviteItem) => {
        const canAct = isPendingStatus(invite.status);

        return (
          <div className="flex justify-end">
            <InviteRowActions
              canAct={canAct}
              onUpdate={() => onUpdate(invite)}
              onDelete={() => onDelete(invite)}
            />
          </div>
        );
      },
    },
  ];

  return (
    <CustomTable<InviteItem>
      data={data}
      columns={columns}
      rowKey={(invite) => invite.id}
      loading={loading}
      emptyMessage="No invitations found"
      currentPage={currentPage}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageChange={onPageChange}
    />
  );
}