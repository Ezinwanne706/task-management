'use client';

import { X, Loader2, Users, Search } from 'lucide-react';
import { User } from '@/actions/users/getAllUsers'; 

interface Props {
  formData: any;
  users: User[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleToggleTeamLead: (id: string) => void; 
  handleRemoveTeamLead: (id: string) => void;
}

export default function AddMembersStep({
  formData,
  users,
  isLoading,
  searchQuery,
  setSearchQuery,
  handleToggleTeamLead,
  handleRemoveTeamLead,
}: Props) {
  const filteredLeads = users.filter(lead =>
      `${lead.firstName} ${lead.lastName} ${lead.email}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className='space-y-6'>
      <div className='border bg-gray-50 p-4 rounded-lg flex items-center'>
        <div className='w-10 h-10 mr-4 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600'>
          <Users size={20} />
        </div>
        <div>
            <h2 className='text-xl font-bold'>Add Members</h2>
            <p className='text-sm text-gray-600'>Select the leads for this project.</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type='text'
          placeholder='Search name or email...'
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className='w-full rounded-md border-2 border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500'
        />
      </div>

      <div className='flex flex-wrap gap-2'>
        {formData.teamLeads.map((id: string) => {
          const lead = users.find((l) => l.id === id);
          if (!lead) return null;
          return (
            <div key={id} className='inline-flex items-center rounded-full bg-indigo-50 border px-3 py-1 text-sm'>
              <span className='text-indigo-700 font-medium'>{lead.firstName} {lead.lastName}</span>
              <button onClick={() => handleRemoveTeamLead(id)} className='ml-2 text-indigo-400 hover:text-red-500'>
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>

      <div className='border rounded-xl overflow-hidden bg-white'>
        {isLoading ? (
          <div className="py-12 flex justify-center"><Loader2 className="animate-spin text-indigo-600" /></div>
        ) : (
          <div className='divide-y max-h-[350px] overflow-y-auto'>
            {filteredLeads.map((lead) => (
              <div 
                key={lead.id} 
                className='flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer'
                onClick={() => handleToggleTeamLead(lead.id)}
              >
                <div className='flex items-center'>
                  <input
                    type='checkbox'
                    checked={formData.teamLeads.includes(lead.id)}
                    onChange={() => {}} // Handle via parent
                    className='mr-4 h-4 w-4 rounded border-gray-300 text-indigo-600'
                  />
                  <div className='w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold mr-3'>
                    {lead.firstName[0]}{lead.lastName[0]}
                  </div>
                  <div className='text-sm'>
                    <p className='font-bold text-gray-900'>{lead.firstName} {lead.lastName}</p>
                    <p className='text-gray-500 text-xs'>{lead.email}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}