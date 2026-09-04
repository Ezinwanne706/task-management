"use client";

import { useState } from 'react';
import { X, Loader2, Search, ChevronDown } from 'lucide-react';
import { User } from '@/actions/users/getAllUsers';
import { useUser } from '@/context/UserContext'; 

interface Props {
  formData: any;
  users: User[];
  departments: any[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleToggleTeamLead: (id: string) => void;
  handleRemoveTeamLead: (id: string) => void;
}

export default function AddMembersStep({
  formData,
  users,
  departments,
  isLoading,
  searchQuery,
  setSearchQuery,
  handleToggleTeamLead,
  handleRemoveTeamLead,
}: Props) {
  const { realUser } = useUser();
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  
  const filteredLeads = users.filter((lead) => {
    const matchesOrg = String(lead.organizationId) === String(realUser?.organizationId);
    const matchesSearch = `${lead.firstName} ${lead.lastName} ${lead.email || ''}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    
    // Filter by department if selected
    const matchesDept = !selectedDepartment || String(lead.departmentId) === selectedDepartment;
    
    return matchesOrg && matchesSearch && matchesDept;
  });

  return (
    <div className='space-y-6'>
      <div className='border border-gray-200 bg-gray-200 p-6 rounded-b-sm'>
        <div className='flex items-center mb-2'>
          <img src='/Members.svg' alt='Members' className='w-12 h-12 mr-4 flex-shrink-0' />
          <h2 className='text-2xl font-bold text-gray-900'>Add Members</h2>
        </div>
        <p className='text-sm text-gray-600'>
            Invite other leads who will be working on this project. <br/>
            <span className="text-gray-600 font-semibold">Note: You are automatically added as a member.</span>
        </p>
      </div>

      <div className='space-y-5 px-1'>
        {/* Search and Department Filter - Side by Side */}
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Find a member by name or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 py-3 pl-12 pr-6 outline-none focus:border-gray-500 text-base shadow-sm placeholder:text-gray-300"
            />
          </div>

          {/* Department Filter Dropdown */}
          <div className="relative">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 py-3 px-4 outline-none focus:border-gray-500 text-base shadow-sm bg-white appearance-none cursor-pointer"
            >
              <option value="">All Departments</option>
              {Array.isArray(departments) && departments.map((dept) => (
                <option key={dept.id || dept.departmentId} value={dept.id || dept.departmentId}>
                  {dept.name || dept.departmentName}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {(formData.teamLeads.length > 0 || realUser?.userId) && (
          <div className="flex flex-wrap gap-2">
            {realUser?.userId && (
                <div className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-sm">
                    <span className="text-gray-950 font-normal">You (Creator)</span>
                </div>
            )}
            {formData.teamLeads.map((id: string) => {
              if (id === realUser?.userId) return null;
              const lead = users.find((l) => String(l.id || l.userId) === String(id));
              if (!lead) return null;
              return (
                <div key={id} className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-sm">
                  <span className="text-gray-950 font-normal">{lead.firstName} {lead.lastName}</span>
                  <button onClick={() => handleRemoveTeamLead(id)} className="ml-1.5 text-gray-500">
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="py-10 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="animate-spin text-gray-600" size={24} />
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400 font-medium">
              No members found matching your filters.
            </div>
          ) : (
            <div className="overflow-hidden">
              <div className="grid grid-cols-[1fr,200px] items-center px-4 py-2 border-b border-gray-100">
                <span className="text-sm font-bold text-gray-900">Name </span>
                <span className="text-sm font-bold text-gray-900 text-right pr-4">Department</span>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {filteredLeads.map((lead) => {
                  const isCreator = String(lead.id) === String(realUser?.userId) || String(lead.userId) === String(realUser?.userId);
                  const isChecked = formData.teamLeads.includes(lead.id) || isCreator;

                  const userDept = Array.isArray(departments) 
                    ? departments.find(d => String(d.id || d.departmentId) === String(lead.departmentId))
                    : null;

                  return (
                    <div
                      key={lead.id}
                      className={`grid grid-cols-[1fr,200px] items-center px-4 py-3 border-b border-gray-50 transition-colors group 
                        ${isCreator ? 'cursor-default opacity-90' : 'cursor-pointer'}
                        ${isChecked ? ' hover:bg-blue-50' : 'hover:bg-gray-50'}`}
                      onClick={() => !isCreator && handleToggleTeamLead(lead.id)}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className={`h-4 w-4 rounded border-gray-300 text-blue-600 shrink-0 ${isCreator ? 'accent-gray-400' : ''}`}
                        />
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold border ${isChecked ? 'bg-blue-100 border-blue-200 text-blue-600' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                              {lead.firstName?.[0]}{lead.lastName?.[0]}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <p className={`text-sm font-bold truncate leading-tight `}>
                                {lead.firstName} {lead.lastName} {isCreator && <span className="ml-1 text-[10px] text-blue-500">(You)</span>}
                            </p>
                            <p className={`text-[12px] truncate `}>
                              {lead.email}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pr-4 text-right">
                          <span className={`text-[13px] font-medium `}>
                              {userDept ? (userDept.name || userDept.departmentName) : 'General'}
                          </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}