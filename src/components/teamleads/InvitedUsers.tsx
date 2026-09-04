'use client';

import React, { JSX, useState } from 'react';
import { Mail, MoreVertical, RefreshCw, Trash2, Clock, User, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CustomTable, { Column } from '../common/CustomTable2';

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

function InviteRowActions({
  onUpdate,
  onDelete,
}: {
  onUpdate: () => void;
  onDelete: () => void;
}): JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
      >
        <MoreVertical size={18} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-10 w-48 bg-white border border-gray-100 rounded-xl shadow-xl z-20 overflow-hidden"
            >
              <button
                onClick={() => {
                  setOpen(false);
                  onUpdate();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
              >
                <RefreshCw size={14} /> Update / Resend
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onDelete();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 transition-colors border-t border-gray-50"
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
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-xs font-bold shrink-0">
            {invite.firstName?.[0]}{invite.lastName?.[0]}
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 capitalize">{invite.firstName} {invite.lastName}</p>
            <p className="text-[10px] text-gray-400 font-bold uppercase">{invite.userType?.replace(/_/g, ' ')}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (_value: unknown, invite: InviteItem) => (
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-gray-600 text-xs font-bold">
            <Mail size={12} className="text-blue-500" /> {invite.email}
          </div>
          <div className="text-[10px] text-gray-400 font-bold pl-[18px]">{invite.phoneNumber || 'N/A'}</div>
        </div>
      ),
    },
    {
      key: 'invitedBy',
      header: 'Invited By',
      render: (_value: unknown, invite: InviteItem) => (
        <div
          className="flex items-center gap-1.5 text-xs text-gray-500 cursor-help"
          title={invite.createdBy}
        >
          <User size={12} className="text-gray-300 shrink-0" />
          <span className="truncate max-w-[80px] font-medium italic">
            {invite.createdBy}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_value: unknown, invite: InviteItem) => (
        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase ${
          invite.status === 'SUCCESSFUL' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
        }`}>
          {invite.status}
        </span>
      ),
    },
    {
      key: 'dateTime',
      header: 'Date/Time',
      render: (_value: unknown, invite: InviteItem) => (
        <>
          <div className="text-xs text-gray-600 font-medium">{new Date(invite.createdAt).toLocaleDateString()}</div>
          <div className="text-[10px] text-gray-400">{new Date(invite.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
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
      header: '',
      render: (_value: unknown, invite: InviteItem) => (
        <div className="flex justify-end">
          <InviteRowActions
            onUpdate={() => onUpdate(invite)}
            onDelete={() => onDelete(invite)}
          />
        </div>
      ),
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