import { X } from 'lucide-react';
import { mockLeads } from '../../teamleads/MockData';

interface Props {
  formData: any;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleToggleTeamLead: (email: string) => void;
  handleRemoveTeamLead: (email: string) => void;
}

export default function AddMembersStep({
  formData,
  searchQuery,
  setSearchQuery,
  handleToggleTeamLead,
  handleRemoveTeamLead,
}: Props) {
  const filteredLeads = mockLeads.filter(
    (lead) =>
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className='space-y-6'>
      <div className='border border-gray-200 bg-gray-200 p-4'>
        <div className='flex items-center mb-2'>
          <img src='/Busts in Silhouette.svg' alt='Members' className='w-10 h-10 mr-4 flex-shrink-0' />
          <h2 className='text-2xl font-bold text-gray-900'>Add Members</h2>
        </div>
        <p className='text-sm text-gray-600'>Invite other leads who will be working on this project.</p>
      </div>

      <input
        type='text'
        placeholder='Search team leads...'
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className='block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-3'
      />

      {/* Selected Leads Chips */}
      <div className='mt-4 flex flex-wrap gap-2'>
        {formData.teamLeads.map((email: string) => {
          const lead = mockLeads.find((l) => l.email === email);
          return (
            <div key={email} className='inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-sm'>
              <img src={lead?.image} className='w-5 h-5 rounded-full mr-2' alt="" />
              <span className='text-gray-700'>{lead?.name}</span>
              <button type='button' onClick={() => handleRemoveTeamLead(email)} className='ml-2'>
                <X className='w-4 h-4' />
              </button>
            </div>
          );
        })}
      </div>

      {/* Leads List */}
      <div className='mt-4'>
        <div className='space-y-2'>
          {filteredLeads.map((lead) => (
            <div key={lead.id} className='flex items-center justify-between rounded-md bg-gray-50 px-3 py-2'>
              <div className='flex items-center'>
                <input
                  type='checkbox'
                  checked={formData.teamLeads.includes(lead.email)}
                  onChange={() => handleToggleTeamLead(lead.email)}
                  className='mr-2'
                />
                <img src={lead.image} alt={lead.name} className='w-8 h-8 rounded-full mr-2' />
                <div>
                  <p className='text-sm font-medium text-gray-900'>{lead.name}</p>
                  <p className='text-sm text-gray-500'>{lead.email}</p>
                </div>
              </div>
              <span className='text-sm text-gray-700'>{lead.department}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}