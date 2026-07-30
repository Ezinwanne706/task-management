'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus, ArrowRight, Clock, CheckCircle2,
  Send, Loader2, AlertCircle,
} from 'lucide-react';
import Image from 'next/image';
import { useToast } from '../ui/toast';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { createDepartmentAction } from '@/actions/departments/createDepartment';
import { editDepartmentAction } from '@/actions/departments/editDepartment';
import { deleteDepartmentAction } from '@/actions/departments/deleteDepartment';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getUsersAction } from '@/actions/users/getAllUsers';
import TablePage from '../common/TablePage';
import { Column } from '../common/CustomTable';

type LeadStatus = 'not_assigned' | 'invite_sent' | 'active';

interface Department {
  departmentId: string;
  departmentName: string;
  description: string;
  leadName: string | null;
  status: LeadStatus;
  organizationId: string;
}

function DeleteDepartmentModal({ isOpen, onClose, onConfirm, isLoading }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="mb-2 text-xl font-bold text-center text-gray-900">Delete Department?</h3>
        <p className="mb-6 text-sm text-center text-gray-500 text-pretty">This action cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onClose} disabled={isLoading} className="flex-1 px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
          <button onClick={onConfirm} disabled={isLoading} className="flex-1 px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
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
  const [view, setView] = useState<'empty' | 'form' | 'table'>('table');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  const [departmentName, setDepartmentName] = useState('');
  const [description, setDescription] = useState('');
  const [currentLeadName, setCurrentLeadName] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);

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

        if (normalized.length === 0 && currentPage === 1 && searchTerm === '') setView('empty');
        else setView('table');
      }
    } catch (err) {
      showToast("Sync failed", "error");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchTerm, showToast, realUser?.organizationId, pageSize]);

  useEffect(() => {
    const timer = setTimeout(() => { loadData(); }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, currentPage, loadData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!realUser?.organizationId) {
      showToast("Session error: Organization ID missing", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        departmentName,
        description,
        organizationId: realUser.organizationId
      };

      const action = editingId
        ? editDepartmentAction(editingId, payload)
        : createDepartmentAction(payload);

      const res = await action;
      if (res?.message) {
        showToast(`Department ${editingId ? 'updated' : 'created'}`, "success");
        setDepartmentName('');
        setDescription('');
        setEditingId(null);
        setCurrentLeadName(null);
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

  const openEditForm = (dept: Department) => {
    setEditingId(dept.departmentId);
    setDepartmentName(dept.departmentName);
    setDescription(dept.description);
    setCurrentLeadName(dept.leadName);
    setView('form');
  };

  const renderStatusBadge = (dept: Department) => {
    switch (dept.status) {
      case 'active':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 text-[9px] font-black uppercase rounded-md border border-green-200/50"><CheckCircle2 size={10} /> Active</span>;
      case 'invite_sent':
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-black uppercase rounded-md border border-amber-200/50"><Clock size={10} /> Invite Sent</span>;
      default:
        return (
          <Link href={`/dashboard/teamleads?deptId=${dept.departmentId}&autoOpen=true`} className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1C1E] text-white text-[10px] font-bold uppercase rounded-lg hover:bg-black transition-all shadow-sm active:scale-95">
            <Send size={10} /> Invite Lead
          </Link>
        );
    }
  };

  // --- Table template column definitions -----------------------------
  // Note: no "actions" column here — CustomTable builds the "..." Edit/Delete
  // column automatically from the onEdit/onDelete props passed to TablePage below.
  const columns: Column<Department>[] = [
    {
      key: 'departmentName',
      header: 'Department Name',
      render: (_value, dept) => (
        <div>
          <span className="font-bold text-gray-900 block text-sm md:text-base">{dept.departmentName}</span>
          <span className="text-xs text-gray-400 font-medium mt-1 block max-w-[150px] md:max-w-xs truncate">{dept.description}</span>
        </div>
      ),
    },
    {
      key: 'leadName',
      header: 'Lead',
      render: (_value, dept) => (
        dept.leadName
          ? <span className="text-sm font-bold text-gray-900">{dept.leadName}</span>
          : <span className="text-gray-400 italic font-medium text-sm">Not Assigned</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (_value, dept) => renderStatusBadge(dept),
    },
  ];

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (view === 'form') return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-10 p-6 border-gray-200 bg-gray-200 rounded-lg">
        <div className="flex items-center gap-3 mb-1">
          <Image src="/Ferris Wheel.svg" alt="icon" width={32} height={32} />
          <h1 className="text-2xl font-bold text-gray-900">{editingId ? 'Edit' : 'Create'} Department</h1>
        </div>
        {editingId && currentLeadName ? (
          <p className="text-gray-600 font-bold text-sm mt-1 uppercase tracking-tight">Led by {currentLeadName}</p>
        ) : (
          <p className="text-gray-500 font-medium text-sm mt-1">Define department details and description.</p>
        )}
      </div>
      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="space-y-3">
          <label className="block text-base font-bold text-gray-900">Department Name</label>
          <input
            type="text" required value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
            placeholder="e.g. Engineering"
            className="w-full px-5 py-4 border border-gray-200 rounded-2xl outline-none font-medium"
          />
        </div>
        <div className="space-y-3">
          <label className="block text-base font-bold text-gray-900">Description</label>
          <textarea
            value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the department's purpose..." rows={6}
            className="w-full px-5 py-4 border border-gray-200 rounded-2xl outline-none resize-none font-medium"
          />
        </div>
        <div className="flex justify-end items-center gap-6">
          <button type="button" onClick={() => { setView('table'); setEditingId(null); }} className="font-bold text-gray-500 hover:text-gray-800 transition-colors">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="px-10 py-4 bg-black text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-gray-800 transition-all active:scale-95">
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <>{editingId ? 'Update' : 'Proceed'} <ArrowRight size={20} /></>}
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
      <DeleteDepartmentModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={confirmDelete} isLoading={isSubmitting} />

      <TablePage<Department>
        title="Departments"
        description="Manage your organizational units"
        data={departments}
        columns={columns}
        rowKey={(dept) => dept.departmentId}
        isLoading={isLoading}
        searchable
        searchPlaceholder="Search..."
        onSearch={(query) => { setSearchTerm(query); setCurrentPage(1); }}
        emptyTitle="No departments found"
        emptyDescription={searchTerm ? "No matching records found in your organization." : "No departments found for your organization."}
        primaryAction={{
          label: 'Create Department',
          icon: <Plus size={18} />,
          onClick: () => { setEditingId(null); setDepartmentName(''); setDescription(''); setCurrentLeadName(null); setView('form'); },
        }}
        onEdit={(dept) => openEditForm(dept)}
        onDelete={(dept) => { setIdToDelete(dept.departmentId); setIsDeleteModalOpen(true); }}
        currentPage={currentPage}
        hasNextPage={currentPage < totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default DepartmentPage;
// 'use client';

// import React, { useState, useEffect, useCallback } from 'react';
// import { 
//   Plus, ArrowRight, Clock, CheckCircle2, 
//   Send, Loader2, MoreVertical, Pencil, Trash2, AlertCircle,
//   ChevronLeft, ChevronRight, Search
// } from 'lucide-react';
// import Image from 'next/image';
// import { useToast } from '../ui/toast';
// import Link from 'next/link';
// import { useUser } from '@/context/UserContext'; 
// import { createDepartmentAction } from '@/actions/departments/createDepartment';
// import { editDepartmentAction } from '@/actions/departments/editDepartment';
// import { deleteDepartmentAction } from '@/actions/departments/deleteDepartment';
// import { getDepartmentsAction } from '@/actions/departments/getDepartment';
// import { getUsersAction } from '@/actions/users/getAllUsers';
 
// type LeadStatus = 'not_assigned' | 'invite_sent' | 'active';
 
// interface Department {
//   departmentId: string;
//   departmentName: string;
//   description: string;
//   leadName: string | null;
//   status: LeadStatus;
//   organizationId: string;
// }

// function DeleteDepartmentModal({ isOpen, onClose, onConfirm, isLoading }: any) {
//   if (!isOpen) return null;
//   return (
//     <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
//       <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
//         <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
//           <AlertCircle className="w-6 h-6 text-red-600" />
//         </div>
//         <h3 className="mb-2 text-xl font-bold text-center text-gray-900">Delete Department?</h3>
//         <p className="mb-6 text-sm text-center text-gray-500 text-pretty">This action cannot be undone.</p>
//         <div className="flex gap-3">
//           <button onClick={onClose} disabled={isLoading} className="flex-1 px-4 py-2 text-sm font-bold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors">Cancel</button>
//           <button onClick={onConfirm} disabled={isLoading} className="flex-1 px-4 py-2 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
//             {isLoading && <Loader2 size={14} className="animate-spin" />} Delete
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
 
// const DepartmentPage = () => {
//   const { realUser } = useUser();
//   const { showToast } = useToast();
//   const [view, setView] = useState<'empty' | 'form' | 'table'>('table');
//   const [departments, setDepartments] = useState<Department[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
  
//   const [searchTerm, setSearchTerm] = useState('');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalItems, setTotalItems] = useState(0);
//   const pageSize = 10;
  
//   const [departmentName, setDepartmentName] = useState('');
//   const [description, setDescription] = useState('');
//   const [currentLeadName, setCurrentLeadName] = useState<string | null>(null);
//   const [editingId, setEditingId] = useState<string | null>(null);
//   const [activeMenu, setActiveMenu] = useState<string | null>(null);
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [idToDelete, setIdToDelete] = useState<string | null>(null);

//   const loadData = useCallback(async () => {
//     if (!realUser?.organizationId) return;
    
//     setIsLoading(true);
//     try {
//       const [deptRes, userRes] = await Promise.all([
//         getDepartmentsAction({ 
//             currentPage, 
//             pageSize, 
//             search: searchTerm,
//             organizationId: realUser.organizationId 
//         }),
//         getUsersAction({ 
//             pageSize: 100, 
//             organizationId: realUser.organizationId 
//         }), 
//       ]);
 
//       const userList = userRes?.data || [];
 
//       if (deptRes.success) {
//         setTotalItems(deptRes.total || 0);

//         const normalized: Department[] = deptRes.data.map((item: any) => {
//           const deptId = item.id; 
//           const teamLeadUser = userList.find((u: any) => 
//             u.departmentId === deptId && 
//             (u.userType === 'TEAMLEAD' || u.role === 'TEAMLEAD')
//           );
 
//           let foundLeadName = null;
//           let calculatedStatus: LeadStatus = 'not_assigned';
 
//           if (teamLeadUser) {
//             foundLeadName = `${teamLeadUser.firstName || ''} ${teamLeadUser.lastName || ''}`.trim();
//             const rawStatus = teamLeadUser.status?.toLowerCase() || '';
//             calculatedStatus = rawStatus === 'active' ? 'active' : 'invite_sent';
//           }

//           return {
//             departmentId: deptId,
//             departmentName: item.name,
//             description: item.description || '',
//             leadName: foundLeadName,
//             status: calculatedStatus,
//             organizationId: item.organizationId
//           };
//         });
 
//         setDepartments(normalized);
        
//         if (normalized.length === 0 && currentPage === 1 && searchTerm === '') setView('empty');
//         else setView('table');
//       }
//     } catch (err) {
//       showToast("Sync failed", "error");
//     } finally {
//       setIsLoading(false);
//     }
//   }, [currentPage, searchTerm, showToast, realUser?.organizationId, pageSize]);

//   useEffect(() => {
//     const timer = setTimeout(() => { loadData(); }, 400);
//     return () => clearTimeout(timer);
//   }, [searchTerm, currentPage, loadData]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!realUser?.organizationId) {
//         showToast("Session error: Organization ID missing", "error");
//         return;
//     }

//     setIsSubmitting(true);
//     try {
//       const payload = { 
//         departmentName, 
//         description,
//         organizationId: realUser.organizationId 
//       };

//       const action = editingId 
//         ? editDepartmentAction(editingId, payload)
//         : createDepartmentAction(payload);
      
//       const res = await action;
//       if (res?.message) {
//         showToast(`Department ${editingId ? 'updated' : 'created'}`, "success");
//         setDepartmentName(''); 
//         setDescription(''); 
//         setEditingId(null); 
//         setCurrentLeadName(null);
//         await loadData();
//         setView('table');
//       } else {
//           showToast(res?.message || "Operation failed", "error");
//       }
//     } catch (error: any) {
//       showToast(error?.message, "error");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };
 
//   const confirmDelete = async () => {
//     if (!idToDelete) return;
//     setIsSubmitting(true);
//     try {
//       const res = await deleteDepartmentAction(idToDelete);
//       if (res?.message) {
//         showToast("Department deleted", "success");
//         await loadData();
//       } else if ((res as any)?.error) {
//         showToast((res as any).error, "error");
//       }
//     } catch (error: any) {
//       showToast(error.message || "Delete failed", "error");
//     } finally {
//       setIsSubmitting(false);
//       setIsDeleteModalOpen(false);
//       setIdToDelete(null);
//     }
//   };
 
//   const renderStatusBadge = (dept: Department) => {
//     switch (dept.status) {
//       case 'active':
//         return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-50 text-green-700 text-[9px] font-black uppercase rounded-md border border-green-200/50"><CheckCircle2 size={10} /> Active</span>;
//       case 'invite_sent':
//         return <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 text-[9px] font-black uppercase rounded-md border border-amber-200/50"><Clock size={10} /> Invite Sent</span>;
//       default:
//         return (
//           <Link href={`/dashboard/teamleads?deptId=${dept.departmentId}&autoOpen=true`} className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A1C1E] text-white text-[10px] font-bold uppercase rounded-lg hover:bg-black transition-all shadow-sm active:scale-95">
//             <Send size={10} /> Invite Lead
//           </Link>
//         );
//     }
//   };

//   if (view === 'form') return (
//     <div className="max-w-5xl mx-auto px-6 py-12">
//       <div className="mb-10 p-6 border-gray-200 bg-gray-200 rounded-lg">
//         <div className="flex items-center gap-3 mb-1">
//           <Image src="/Ferris Wheel.svg" alt="icon" width={32} height={32} />
//           <h1 className="text-2xl font-bold text-gray-900">{editingId ? 'Edit' : 'Create'} Department</h1>
//         </div>
//         {editingId && currentLeadName ? (
//            <p className="text-gray-600 font-bold text-sm mt-1 uppercase tracking-tight">Led by {currentLeadName}</p>
//         ) : (
//           <p className="text-gray-500 font-medium text-sm mt-1">Define department details and description.</p>
//         )}
//       </div>
//       <form onSubmit={handleSubmit} className="space-y-10">
//         <div className="space-y-3">
//           <label className="block text-base font-bold text-gray-900">Department Name</label>
//           <input 
//             type="text" required value={departmentName} 
//             onChange={(e) => setDepartmentName(e.target.value)} 
//             placeholder="e.g. Engineering" 
//             className="w-full px-5 py-4 border border-gray-200 rounded-2xl outline-none font-medium" 
//           />
//         </div>
//         <div className="space-y-3">
//           <label className="block text-base font-bold text-gray-900">Description</label>
//           <textarea 
//             value={description} onChange={(e) => setDescription(e.target.value)} 
//             placeholder="Describe the department's purpose..." rows={6} 
//             className="w-full px-5 py-4 border border-gray-200 rounded-2xl outline-none resize-none font-medium" 
//           />
//         </div>
//         <div className="flex justify-end items-center gap-6">
//           <button type="button" onClick={() => { setView('table'); setEditingId(null); }} className="font-bold text-gray-500 hover:text-gray-800 transition-colors">Cancel</button>
//           <button type="submit" disabled={isSubmitting} className="px-10 py-4 bg-black text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-gray-800 transition-all active:scale-95">
//             {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <>{editingId ? 'Update' : 'Proceed'} <ArrowRight size={20} /></>}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
 
//   return (
//     <div className="max-w-7xl mx-auto px-4 md:px-6 py-10">
//       <DeleteDepartmentModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={confirmDelete} isLoading={isSubmitting} />
      
//       <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
//         <div>
//           <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight text-center md:text-left">Departments</h1>
//           <p className="text-sm text-gray-500 mt-2 font-medium text-center md:text-left">Manage your organizational units</p>
//         </div>

//         <div className="flex flex-col sm:flex-row items-center gap-3 flex-1 max-w-2xl justify-end">
//           <div className="relative w-full sm:flex-1 sm:max-w-md">
//             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//             <input
//               type="text"
//               value={searchTerm}
//               onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
//               placeholder="Search..."
//               className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none text-sm font-medium shadow-sm"
//             />
//           </div>
//           <button onClick={() => { setEditingId(null); setDepartmentName(''); setDescription(''); setCurrentLeadName(null); setView('form'); }} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-md active:scale-95 text-sm whitespace-nowrap">
//             <Plus size={18} /> Create Department
//           </button>
//         </div>
//       </div>

//       <div className="bg-white border border-gray-200 rounded-2xl md:rounded-4xl overflow-hidden shadow-sm flex flex-col min-h-100">
//         <div className="overflow-x-auto">
//           <table className="w-full text-left border-collapse min-w-[700px]">
//             <thead>
//               <tr className="bg-gray-50/50 border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">
//                 <th className="px-6 md:px-10 py-5">Department Name</th>
//                 <th className="px-6 md:px-10 py-5">Lead</th>
//                 <th className="px-6 md:px-10 py-5">Status</th>
//                 <th className="px-4 md:px-5 py-5 text-right w-16"></th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-100 relative">
//               {isLoading ? (
//                 <tr>
//                   <td colSpan={4} className="py-24 text-center">
//                     <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
//                   </td>
//                 </tr>
//               ) : departments.length > 0 ? (
//                 departments.map((dept) => (
//                   <tr key={dept.departmentId} className="hover:bg-gray-50/40 transition-colors group">
//                     <td className="px-6 md:px-10 py-7">
//                       <span className="font-bold text-gray-900 block text-sm md:text-base group-hover:text-blue-600 transition-colors">{dept.departmentName}</span>
//                       <span className="text-xs text-gray-400 font-medium mt-1 block max-w-[150px] md:max-w-xs truncate">{dept.description}</span>
//                     </td>
//                     <td className="px-6 md:px-10 py-7 text-sm font-bold text-gray-900">
//                       {dept.leadName || <span className="text-gray-400 italic font-medium">Not Assigned</span>}
//                     </td>
//                     <td className="px-6 md:px-10 py-7">{renderStatusBadge(dept)}</td>
//                     <td className="px-4 md:px-5 py-7 text-right relative">
//                       <button 
//                         onClick={() => setActiveMenu(activeMenu === dept.departmentId ? null : dept.departmentId)} 
//                         className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-900 z-30"
//                       >
//                         <MoreVertical size={20} strokeWidth={3}/>
//                       </button>
                      
//                       {activeMenu === dept.departmentId && (
//                         <>
//                           <div className="fixed inset-0 z-40" onClick={() => setActiveMenu(null)} />
//                           <div className="absolute right-4 md:right-10 top-12 w-40 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 py-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
//                             <button onClick={() => { 
//                               setEditingId(dept.departmentId); 
//                               setDepartmentName(dept.departmentName); 
//                               setDescription(dept.description); 
//                               setCurrentLeadName(dept.leadName);
//                               setView('form'); 
//                               setActiveMenu(null); 
//                             }} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
//                               <Pencil size={15} className="text-gray-400" /> Edit Details
//                             </button>
//                             <button onClick={() => { setIdToDelete(dept.departmentId); setIsDeleteModalOpen(true); setActiveMenu(null); }} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors">
//                               <Trash2 size={15} /> Delete
//                             </button>
//                           </div>
//                         </>
//                       )}
//                     </td>
//                   </tr>
//                 ))
//               ) : (
//                 <tr>
//                   <td colSpan={4} className="py-20 text-center text-gray-400 font-medium">
//                       {searchTerm ? "No matching records found in your organization." : "No departments found for your organization."}
//                   </td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         </div>

//         {totalItems > pageSize && (
//           <div className="px-6 md:px-10 py-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between bg-white rounded-b-2xl md:rounded-b-4xl mt-auto gap-4">
//              <p className="text-sm text-gray-500 font-medium italic">
//               Showing <span className="text-gray-900 font-bold">{(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, totalItems)}</span> of <span className="text-gray-900 font-bold">{totalItems}</span>
//             </p>
//             <div className="flex items-center gap-3">
//               <button 
//                 onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
//                 disabled={currentPage === 1 || isLoading}
//                 className="p-2 border border-gray-200 rounded-xl disabled:opacity-30 transition-all active:scale-95"
//               >
//                 <ChevronLeft size={16} />
//               </button>
//               <button 
//                 onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(totalItems / pageSize)))}
//                 disabled={currentPage === Math.ceil(totalItems / pageSize) || isLoading}
//                 className="p-2 bg-[#1A1C1E] text-white rounded-xl disabled:bg-gray-200 shadow-md active:scale-95"
//               >
//                 <ChevronRight size={16} />
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default DepartmentPage;
