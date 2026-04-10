'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Building2, ArrowRight, Clock, CheckCircle2, Send } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '../ui/toast'; 
import Link from 'next/link';

type LeadStatus = 'not_assigned' | 'invite_sent' | 'active';

interface Department {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  leadName: string | null;
  status: LeadStatus;
}

const DepartmentPage = () => {
  const { showToast } = useToast();
  const [view, setView] = useState<'empty' | 'form' | 'table'>('empty');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [deptName, setDeptName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const savedData = localStorage.getItem('organisation_departments');
    
    if (savedData) {
      const parsed = JSON.parse(savedData);
      if (parsed.length > 0) {
        const mockData: Department[] = [
          {
            id: 'mock-1',
            name: 'Engineering',
            description: 'Development of core infrastructure.',
            createdBy: 'Emmanuel Ojo',
            leadName: 'Sarah Jenkins',
            status: 'active'
          },
          {
            id: 'mock-2',
            name: 'Marketing & Growth',
            description: 'Brand management and acquisition.',
            createdBy: 'System Admin',
            leadName: 'David Miller',
            status: 'invite_sent'
          }
        ];
        setDepartments([...parsed, ...mockData]);
        setView('table');
      } else {
        setView('empty');
      }
    } else {
      // First time ever landing here
      setView('empty');
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newDept: Department = {
      id: Math.random().toString(36).substr(2, 9),
      name: deptName,
      description: description,
      createdBy: 'You', // Current user
      leadName: null,
      status: 'not_assigned'
    };

    const existing = JSON.parse(localStorage.getItem('organisation_departments') || '[]');
    const updated = [...existing, newDept];
    
    // Save only user-created data to localStorage
    localStorage.setItem('organisation_departments', JSON.stringify(updated));
    
    // Update local state (which includes mock data from the useEffect logic)
    setDepartments((prev) => [newDept, ...prev]);
    
    showToast(`${deptName} created successfully.`, 'success');
    setDeptName('');
    setDescription('');
    setView('table');
  };

  const renderStatusBadge = (dept: Department) => {
    switch (dept.status) {
      case 'active':
        return (
          <span className="flex items-center w-fit gap-1.5 px-3 py-1 bg-green-50 text-green-700 text-[10px] font-black uppercase rounded-full border border-green-200">
            <CheckCircle2 size={12} /> Active
          </span>
        );
      case 'invite_sent':
        return (
          <span className="flex items-center w-fit gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-[10px] font-black uppercase rounded-full border border-amber-200">
            <Clock size={12} /> Invite Sent
          </span>
        );
      default:
        return (
          <Link 
            href={`/dashboard/teamleads?deptId=${dept.id}&autoOpen=true`}
            className="flex items-center w-fit gap-2 px-4 py-2 bg-[#1A1C1E] text-white text-[11px] font-bold uppercase rounded-xl hover:bg-black transition-all shadow-sm active:scale-95"
          >
            <Send size={12} />
            Send Invite
          </Link>
        );
    }
  };

  if (view === 'empty') {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <Building2 size={40} className="text-gray-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No department created</h2>
        <p className="text-gray-500 mb-8 max-w-sm font-medium">Create the first department in the organisation</p>
        <button onClick={() => setView('form')} className="flex items-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-xl">
          Create your first department <Plus size={20} />
        </button>
      </div>
    );
  }

  if (view === 'form') {
    return (
      <div className="min-h-screen bg-white text-gray-900 font-sans">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="mb-10 p-6 bg-[#F9FAFB] rounded-lg">
            <div className="flex items-center gap-3 mb-1">
              <Image src="/Ferris Wheel.svg" alt="create" width={32} height={32} />
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Create Department</h1>
            </div>
            <p className="text-gray-500 text-md font-medium">Define a new department for your organisation.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-3">
              <label className="block text-base font-bold text-gray-900">Department Name</label>
              <input
                type="text"
                required
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="e.g. Engineering"
                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all font-medium"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-base font-bold text-gray-900">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the department's purpose..."
                rows={6}
                required
                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none resize-none font-medium"
              />
            </div>

            <div className="flex justify-end items-center gap-6 pt-6">
              <button type="button" onClick={() => setView(departments.length > 0 ? 'table' : 'empty')} className="text-base font-bold text-gray-500 hover:text-gray-800 transition-colors">
                Cancel
              </button>
              <button type="submit" className="px-10 py-4 bg-black text-white rounded-2xl flex items-center gap-2 font-bold shadow-lg hover:bg-gray-800 transition-all active:scale-95">
                Proceed <ArrowRight size={20} />
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 font-sans">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Departments</h1>
          <p className="text-sm text-gray-500 mt-2 font-medium">All departments across the organisation</p>
        </div>
        <button
          onClick={() => setView('form')}
          className="flex items-center gap-2 px-6 py-3.5 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-md active:scale-95"
        >
          <Plus size={18} />
          Create Department
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-[2rem] overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]">
              <th className="px-10 py-5">Department Name</th>
              <th className="px-10 py-5">Created By</th>
              <th className="px-10 py-5">Lead</th>
              <th className="px-10 py-5">Lead Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {departments.map((dept) => (
              <tr key={dept.id} className="hover:bg-gray-50/40 transition-colors group">
                <td className="px-10 py-7">
                  <span className="font-bold text-gray-900 block text-base group-hover:text-blue-600 transition-colors">{dept.name}</span>
                  <span className="text-xs text-gray-400 font-medium mt-1 block max-w-xs truncate">{dept.description}</span>
                </td>
                <td className="px-10 py-7 text-gray-600 font-semibold text-sm">
                  {dept.createdBy}
                </td>
                <td className="px-10 py-7 text-sm">
                  {dept.leadName ? (
                    <span className="font-bold text-gray-900">{dept.leadName}</span>
                  ) : (
                    <span className="text-gray-400 italic font-medium">Not Assigned</span>
                  )}
                </td>
                <td className="px-10 py-7">
                  {renderStatusBadge(dept)}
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