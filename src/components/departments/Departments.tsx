'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, Clock, CheckCircle2, Send, Loader2, AlertCircle, Pencil, Trash2, MoreVertical, Search
} from 'lucide-react';
import { useToast } from '../ui/toast';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { createDepartmentAction } from '@/actions/departments/createDepartment';
import { editDepartmentAction } from '@/actions/departments/editDepartment';
import { deleteDepartmentAction } from '@/actions/departments/deleteDepartment';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getUsersAction } from '@/actions/users/getAllUsers';
import CustomTable, { Column } from '@/components/common/CustomTable2';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import DepartmentForm from '@/components/departments/CreateDepartment';

type LeadStatus = 'not_assigned' | 'invite_sent' | 'active';

interface Department {
  departmentId: string;
  departmentName: string;
  description: string;
  leadName: string | null;
  status: LeadStatus;
  organizationId: string;
}

interface FormState {
  editingId: string | null;
  departmentName: string;
  description: string;
  currentLeadName: string | null;
}

function DeleteDepartmentModal({ isOpen, onClose, onConfirm, isLoading }: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-xl sm:rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="mb-2 text-lg sm:text-xl font-bold text-center text-gray-900">Delete Department?</h3>
        <p className="mb-6 text-xs sm:text-sm text-center text-gray-500 text-pretty">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onClose} disabled={isLoading} className="flex-1 px-4 py-2 text-xs sm:text-sm font-bold text-gray-700 bg-gray-100 rounded-lg sm:rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={isLoading} className="flex-1 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-red-600 rounded-lg sm:rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
            {isLoading && <Loader2 size={14} className="animate-spin" />} Delete
          </button>
        </div>
      </div>
    </div>
  );
}

const DepartmentPage = () => {
  const { realUser } = useUser();
  const { showToast } = useToast();
  const [view, setView] = useState<'form' | 'table'>('table');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  const [formState, setFormState] = useState<FormState>({
    editingId: null,
    departmentName: '',
    description: '',
    currentLeadName: null,
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!realUser?.organizationId) return;

    setIsLoading(true);
    try {
      const [deptRes, userRes] = await Promise.all([
        getDepartmentsAction({
          currentPage,
          pageSize,
          search: searchTerm,
          organizationId: realUser.organizationId
        }),
        getUsersAction({
          pageSize: 100,
          organizationId: realUser.organizationId
        }),
      ]);

      const userList = userRes?.data || [];

      if (deptRes.success) {
        setTotalItems(deptRes.total || 0);

        const normalized: Department[] = deptRes.data.map((item: any) => {
          const deptId = item.id;
          const teamLeadUser = userList.find((u: any) =>
            u.departmentId === deptId &&
            (u.userType === 'TEAMLEAD' || u.role === 'TEAMLEAD')
          );

          let foundLeadName = null;
          let calculatedStatus: LeadStatus = 'not_assigned';

          if (teamLeadUser) {
            foundLeadName = `${teamLeadUser.firstName || ''} ${teamLeadUser.lastName || ''}`.trim();
            const rawStatus = teamLeadUser.status?.toLowerCase() || '';
            calculatedStatus = rawStatus === 'active' ? 'active' : 'invite_sent';
          }

          return {
            departmentId: deptId,
            departmentName: item.name,
            description: item.description || '',
            leadName: foundLeadName,
            status: calculatedStatus,
            organizationId: item.organizationId
          };
        });

        setDepartments(normalized);
        setView('table');
      }
    } catch {
      showToast("Sync failed", "error");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchTerm, showToast, realUser?.organizationId, pageSize]);

  useEffect(() => {
    const timer = setTimeout(() => { loadData(); }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, currentPage, loadData]);

  const handleFormSubmit = async (values: { departmentName: string; description: string }) => {
    if (!realUser?.organizationId) {
      showToast("Session error: Organization ID missing", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        departmentName: values.departmentName,
        description: values.description,
        organizationId: realUser.organizationId
      };

      const action = formState.editingId
        ? editDepartmentAction(formState.editingId, payload)
        : createDepartmentAction(payload);

      const res = await action;
      if (res?.message) {
        showToast(`Department ${formState.editingId ? 'updated' : 'created'}`, "success");
        resetForm();
        await loadData();
        setView('table');
      } else {
        showToast(res?.message || "Operation failed", "error");
      }
    } catch (error: any) {
      showToast(error?.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!idToDelete) return;
    setIsSubmitting(true);
    try {
      const res = await deleteDepartmentAction(idToDelete);
      if (res?.message) {
        showToast("Department deleted", "success");
        await loadData();
      } else if ((res as any)?.error) {
        showToast((res as any).error, "error");
      }
    } catch (error: any) {
      showToast(error.message || "Delete failed", "error");
    } finally {
      setIsSubmitting(false);
      setIsDeleteModalOpen(false);
      setIdToDelete(null);
    }
  };

  const resetForm = () => {
    setFormState({
      editingId: null,
      departmentName: '',
      description: '',
      currentLeadName: null,
    });
  };

  const openEditForm = (dept: Department) => {
    setFormState({
      editingId: dept.departmentId,
      departmentName: dept.departmentName,
      description: dept.description,
      currentLeadName: dept.leadName,
    });
    setView('form');
  };

  const handleCancelForm = () => {
    setView('table');
    resetForm();
  };

  const renderStatusBadge = (dept: Department) => {
    switch (dept.status) {
      case 'active':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 text-[9px] font-black uppercase rounded-md border border-green-200/50"><CheckCircle2 size={10} /> Active</span>;
      case 'invite_sent':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-black uppercase rounded-md border border-amber-200/50"><Clock size={10} /> Invite Sent</span>;
      default:
        return (
          <Link href={`/dashboard/teamleads?deptId=${dept.departmentId}&autoOpen=true`} className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1C1E] text-white text-[9px] sm:text-[10px] font-bold uppercase rounded-lg hover:bg-black transition-all shadow-sm active:scale-95">
            <Send size={10} /> Invite
          </Link>
        );
    }
  };

  const columns: Column<Department>[] = [
    {
      key: 'departmentName',
      header: 'Department Name',
      render: (_value, dept) => (
        <div className="min-w-0">
          <span className="font-bold text-gray-900 block text-sm md:text-base lg:text-base truncate">{dept.departmentName}</span>
          <span className="text-xs md:text-sm text-gray-400 font-medium mt-0.5 block truncate">{dept.description}</span>
        </div>
      ),
    },
    // {
    //   key: 'leadName',
    //   header: 'Lead',
    //   render: (_value, dept) => (
    //     <span className={`text-sm md:text-base font-bold ${dept.leadName ? 'text-gray-900' : 'text-gray-400 italic'}`}>
    //       {dept.leadName || 'Not Assigned'}
    //     </span>
    //   ),
    // },
    {
      key: 'status',
      header: 'Status',
      render: (_value, dept) => renderStatusBadge(dept),
    },
    {
      key: 'actions',
      header: 'ACTIONS',
      headerClassName: 'text-right',
      cellClassName: 'text-right',
      render: (_value, dept) => (
        <div className="relative flex justify-end">
          <button
            onClick={() => setActiveMenu(activeMenu === dept.departmentId ? null : dept.departmentId)}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-900"
            aria-label="Actions menu"
          >
            <MoreVertical size={18} strokeWidth={3} />
          </button>

          {activeMenu === dept.departmentId && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setActiveMenu(null)} />
              <div className="absolute right-0 top-full mt-1 w-36 sm:w-40 bg-white border border-gray-100 rounded-lg sm:rounded-xl shadow-lg sm:shadow-2xl z-50 py-1 sm:py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
                <button
                  onClick={() => {
                    openEditForm(dept);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Pencil size={14} className="text-gray-400 flex-shrink-0" /> Edit
                </button>
                <button
                  onClick={() => {
                    setIdToDelete(dept.departmentId);
                    setIsDeleteModalOpen(true);
                    setActiveMenu(null);
                  }}
                  className="w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={14} className="flex-shrink-0" /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      ),
    },
  ];

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const toolbar = (
    <div className="flex flex-col gap-3 sm:gap-4 lg:gap-6 sm:flex-row sm:items-center">
      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          placeholder="Search departments..."
          className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-transparent border border-gray-200 rounded-lg sm:rounded-xl outline-none text-xs sm:text-sm md:text-base font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <button
        onClick={() => {
          resetForm();
          setView('form');
        }}
        className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3 md:px-8 bg-black text-white rounded-lg sm:rounded-xl font-bold hover:bg-gray-800 transition-all shadow-md active:scale-95 text-xs sm:text-sm md:text-base whitespace-nowrap flex-shrink-0"
      >
        <Plus size={16} className="sm:w-[18px] sm:h-[18px]" /> Create
      </button>
    </div>
  );

  if (view === 'form') {
    return (
      <DepartmentForm
        editingId={formState.editingId}
        currentLeadName={formState.currentLeadName}
        isSubmitting={isSubmitting}
        initialDepartmentName={formState.departmentName}
        initialDescription={formState.description}
        onSubmit={handleFormSubmit}
        onCancel={handleCancelForm}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-gray-50 py-6 sm:py-10 lg:py-12">
        <LoadingSpinner size="lg" message="Loading departments..." />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 py-6 sm:py-10 lg:py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <DeleteDepartmentModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          isLoading={isSubmitting}
        />

        <div className="mb-6 sm:mb-8 lg:mb-10">
          <h1 className="text-xl sm:text-3xl md:text-2xl lg:text-4xl font-bold text-gray-900 tracking-tight">Departments</h1>
          <p className="text-xs sm:text-sm md:text-base text-gray-500 mt-1 sm:mt-2 lg:mt-3 font-medium">Manage your organizational units</p>
        </div>

        <div className="bg-white rounded-lg sm:rounded-2xl overflow-hidden shadow-sm border border-gray-200">
          <CustomTable<Department>
            data={departments}
            columns={columns}
            rowKey={(dept) => dept.departmentId}
            loading={isLoading}
            emptyMessage={searchTerm ? "No matching records found." : "No departments found."}
            toolbar={toolbar}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default DepartmentPage;