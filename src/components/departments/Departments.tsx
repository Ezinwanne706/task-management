/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from 'react';
import { 
  Plus, Building2, ArrowRight, Clock, CheckCircle2, 
  Send, Loader2, MoreVertical, Pencil, Trash2, AlertCircle 
} from 'lucide-react';
import Image from 'next/image';
import { useToast } from '../ui/toast'; 
import Link from 'next/link';
import { createDepartmentAction } from '@/actions/departments/createDepartment';
import { editDepartmentAction } from '@/actions/departments/editDepartment';
import { deleteDepartmentAction } from '@/actions/departments/deleteDepartment';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getUsersAction } from '@/actions/users/getAllUsers'; 

type LeadStatus = 'not_assigned' | 'invite_sent' | 'active';

interface Department {
  departmentId: string;
  departmentName: string; 
  description: string;
  createdBy: string; // Will store the Name after mapping
  leadName: string | null;
  status: LeadStatus;
}

// --- DELETE MODAL ---
function DeleteDepartmentModal({ isOpen, onClose, onConfirm, isLoading }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="mb-2 text-xl font-bold text-center text-gray-900">Delete Department?</h3>
        <p className="mb-6 text-sm text-center text-gray-500 text-pretty">This will permanently remove the department. This action cannot be undone.</p>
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
  const { showToast } = useToast();
  const [view, setView] = useState<'empty' | 'form' | 'table'>('table');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [departmentName, setDepartmentName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);

  // --- DATA FETCHING & USER MAPPING ---
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [deptRes, userRes] = await Promise.all([
        getDepartmentsAction({ pageSize: 100 }),
        getUsersAction()
      ]);

      const userList = userRes?.data || [];

      if (deptRes.success) {
        const normalized: Department[] = deptRes.data.map((item: any) => {
          // Find the user object where the ID matches the department's createdBy ID
          const creator = userList.find((u: any) => u.id === item.createdBy || u.userId === item.createdBy);
          
          return {
            departmentId: item.id,
            departmentName: item.name,
            description: item.description || '',
            createdBy: creator ? `${creator.firstName || ''} ${creator.lastName || ''}`.trim() : "Unknown User",
            leadName: item.leadName || null,
            status: item.status || 'not_assigned'
          };
        });

        setDepartments(normalized);
        setView(normalized.length > 0 ? 'table' : 'empty');
      }
    } catch (err) {
      showToast("Data synchronization failed", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const action = editingId 
        ? editDepartmentAction(editingId, { departmentName, description })
        : createDepartmentAction({ departmentName, description });
      
      const res = await action;
      if (res?.message) {
        showToast(`Department ${editingId ? 'updated' : 'created'} successfully`, "success");
        setDepartmentName(''); setDescription(''); setEditingId(null);
        await loadData();
        setView('table');
      }
    } catch (error) {
      showToast("Could not save department", "error");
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
      }
    } finally {
      setIsSubmitting(false);
      setIsDeleteModalOpen(false);
      setIdToDelete(null);
    }
  };

  const renderStatusBadge = (dept: Department) => {
    switch (dept.status) {
      case 'active':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-[10px] font-black uppercase rounded-full border border-green-200"><CheckCircle2 size={12} /> Active</span>;
      case 'invite_sent':
        return <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-[10px] font-black uppercase rounded-full border border-amber-200"><Clock size={12} /> Invite Sent</span>;
      default:
        return (
          <Link href={`/dashboard/teamleads?deptId=${dept.departmentId}&autoOpen=true`} className="flex items-center gap-2 px-4 py-2 bg-[#1A1C1E] text-white text-[11px] font-bold uppercase rounded-xl hover:bg-black transition-all shadow-sm active:scale-95">
            <Send size={12} /> Send Invite
          </Link>
        );
    }
  };

  if (isLoading) return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
      <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Fetching Data...</p>
    </div>
  );

  if (view === 'empty') return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6"><Building2 size={40} className="text-gray-400" /></div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">No departments found</h2>
      <p className="text-gray-500 mb-8 max-w-sm">Start by creating the first department for your organization.</p>
      <button onClick={() => setView('form')} className="flex items-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-xl active:scale-95">
        Create Department <Plus size={20} />
      </button>
    </div>
  );

  if (view === 'form') return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="mb-10 p-6 bg-[#F9FAFB] rounded-lg">
        <div className="flex items-center gap-3 mb-1">
          <Image src="/Ferris Wheel.svg" alt="icon" width={32} height={32} />
          <h1 className="text-2xl font-bold text-gray-900">{editingId ? 'Edit' : 'Create'} Department</h1>
        </div>
        <p className="text-gray-500 font-medium">Define department details and description.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="space-y-3">
          <label className="block text-base font-bold text-gray-900">Department Name</label>
          <input 
            type="text" required value={departmentName} 
            onChange={(e) => setDepartmentName(e.target.value)} 
            placeholder="e.g. Engineering" 
            className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all font-medium" 
          />
        </div>
        <div className="space-y-3">
          <label className="block text-base font-bold text-gray-900">Description</label>
          <textarea 
            value={description} onChange={(e) => setDescription(e.target.value)} 
            placeholder="Describe the department's purpose..." rows={6} 
            className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none resize-none font-medium" 
          />
        </div>
        <div className="flex justify-end items-center gap-6">
          <button type="button" onClick={() => setView('table')} className="font-bold text-gray-500 hover:text-gray-800">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="px-10 py-4 bg-black text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-gray-800 transition-all active:scale-95">
            {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <>{editingId ? 'Update' : 'Proceed'} <ArrowRight size={20} /></>}
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <DeleteDepartmentModal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={confirmDelete} isLoading={isSubmitting} />
      
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Departments</h1>
          <p className="text-sm text-gray-500 mt-2 font-medium">Manage all organizational units</p>
        </div>
        <button onClick={() => { setEditingId(null); setDepartmentName(''); setDescription(''); setView('form'); }} className="flex items-center gap-2 px-6 py-3.5 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-md active:scale-95">
          <Plus size={18} /> Create Department
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-4xl overflow-visible shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">
              <th className="px-10 py-5">Department Name</th>
              <th className="px-10 py-5">Created By</th>
              <th className="px-10 py-5">Lead</th>
              <th className="px-10 py-5">Status</th>
              <th className="px-5 py-5 text-right w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {departments.map((dept) => (
              <tr key={dept.departmentId} className="hover:bg-gray-50/40 transition-colors group">
                <td className="px-10 py-7">
                  <span className="font-bold text-gray-900 block text-base group-hover:text-blue-600 transition-colors">{dept.departmentName}</span>
                  <span className="text-xs text-gray-400 font-medium mt-1 block max-w-xs truncate">{dept.description}</span>
                </td>
                <td className="px-10 py-7 text-gray-600 font-semibold text-sm">{dept.createdBy}</td>
                <td className="px-10 py-7 text-sm">
                  {dept.leadName ? <span className="font-bold text-gray-900">{dept.leadName}</span> : <span className="text-gray-400 italic font-medium">Not Assigned</span>}
                </td>
                <td className="px-10 py-7">{renderStatusBadge(dept)}</td>
                <td className="px-5 py-7 text-right relative overflow-visible">
                  <button onClick={() => setActiveMenu(activeMenu === dept.departmentId ? null : dept.departmentId)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-900">
                    <MoreVertical size={20} strokeWidth={3}/>
                  </button>
                  {activeMenu === dept.departmentId && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)} />
                      <div className="absolute right-10 top-12 w-40 bg-white border border-gray-100 rounded-xl shadow-2xl z-20 py-1.5">
                        <button onClick={() => { setEditingId(dept.departmentId); setDepartmentName(dept.departmentName); setDescription(dept.description); setView('form'); setActiveMenu(null); }} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                          <Pencil size={15} className="text-gray-400" /> Edit Details
                        </button>
                        <button onClick={() => { setIdToDelete(dept.departmentId); setIsDeleteModalOpen(true); setActiveMenu(null); }} className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 size={15} /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DepartmentPage;