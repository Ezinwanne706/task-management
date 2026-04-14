/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

<<<<<<< HEAD
import { X, Loader2, Users, Search } from 'lucide-react';
import { User } from '@/actions/users/getAllUsers';

interface Props {
	formData: any;
	users: User[];
	isLoading: boolean;
	searchQuery: string;
	setSearchQuery: (val: string) => void;
	handleToggleTeamLead: (id: string) => void;
	handleRemoveTeamLeadAction: (id: string) => void;
=======
import { X, Loader2, Search } from 'lucide-react';
import { User } from '@/actions/users/getAllUsers';

interface Props {
  formData: any;
  users: User[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleToggleTeamLead: (id: string) => void;
  handleRemoveTeamLead: (id: string) => void;
>>>>>>> origin/chigozim-track
}

export default function AddMembersStep({
	formData,
	users,
	isLoading,
	searchQuery,
	setSearchQuery,
	handleToggleTeamLead,
	handleRemoveTeamLeadAction,
}: Props) {
<<<<<<< HEAD
	const filteredLeads = users.filter((lead) =>
		`${lead.firstName} ${lead.lastName} ${lead.email}`
			.toLowerCase()
			.includes(searchQuery.toLowerCase()),
	);

	return (
		<div className='space-y-6'>
			<div className='border bg-gray-50 p-4 rounded-lg flex items-center'>
				<div className='w-10 h-10 mr-4 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600'>
					<Users size={20} />
				</div>
				<div>
					<h2 className='text-xl font-bold'>Add Members</h2>
					<p className='text-sm text-gray-600'>
						Select the leads for this project.
					</p>
				</div>
			</div>

			<div className='relative'>
				<Search className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4' />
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
						<div
							key={id}
							className='inline-flex items-center rounded-full bg-indigo-50 border px-3 py-1 text-sm'
						>
							<span className='text-indigo-700 font-medium'>
								{lead.firstName} {lead.lastName}
							</span>
							<button
								onClick={() => handleRemoveTeamLeadAction(id)}
								className='ml-2 text-indigo-400 hover:text-red-500'
							>
								<X size={14} />
							</button>
						</div>
					);
				})}
			</div>

			<div className='border rounded-xl overflow-hidden bg-white'>
				{isLoading ? (
					<div className='py-12 flex justify-center'>
						<Loader2 className='animate-spin text-indigo-600' />
					</div>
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
										{lead.firstName[0]}
										{lead.lastName[0]}
									</div>
									<div className='text-sm'>
										<p className='font-bold text-gray-900'>
											{lead.firstName} {lead.lastName}
										</p>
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
=======
  const filteredLeads = users.filter((lead) =>
    `${lead.firstName} ${lead.lastName}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className='space-y-6'>
      {/* Header Div - Left unchanged */}
      <div className='border border-gray-200 bg-gray-200 p-6 rounded-b-sm'>
        <div className='flex items-center mb-2'>
          <img
            src='/Members.svg'
            alt='Members'
            className='w-12 h-12 mr-4 flex-shrink-0'
          />
          <h2 className='text-2xl font-bold text-gray-900'>
            Add Members
          </h2>
        </div>
        <p className='text-sm text-gray-600'>
            Invite other leads who will be working on this project.
        </p>
      </div>

      <div className='space-y-5 px-1'>
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Find a member"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border-2 border-gray-200 py-3 pl-12 pr-6 outline-none focus:border-indigo-500 text-base shadow-sm placeholder:text-gray-300"
          />
        </div>

        {/* Selected Badges */}
        {formData.teamLeads.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {formData.teamLeads.map((id: string) => {
              const lead = users.find((l) => l.id === id);
              if (!lead) return null;
              return (
                <div key={id} className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-sm">
                  <span className="text-indigo-700 font-bold">{lead.firstName} {lead.lastName}</span>
                  <button onClick={() => handleRemoveTeamLead(id)} className="ml-1.5 text-indigo-400 hover:text-red-500">
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-white">
          {isLoading ? (
            <div className="py-10 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="animate-spin text-indigo-600" size={24} />
            </div>
          ) : (
            <div className="overflow-hidden">
              {/* TABLE HEADER - Headers aligned to the columns */}
              <div className="grid grid-cols-[1fr,200px] items-center px-4 py-2 border-b border-gray-100">
                <span className="text-sm font-bold text-gray-900">Name</span>
                <span className="text-sm font-bold text-gray-900 text-right pr-4">Department</span>
              </div>

              {/* TABLE BODY */}
              <div className="max-h-[400px] overflow-y-auto">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="grid grid-cols-[1fr,200px] items-center px-4 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-50 transition-colors group"
                    onClick={() => handleToggleTeamLead(lead.id)}
                  >
                    {/* Checkbox and Member Info combined in one column */}
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={formData.teamLeads.includes(lead.id)}
                        onChange={() => {}} 
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 shrink-0"
                      />
                      
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full shrink-0 bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500 border border-gray-200">
                            {lead.firstName[0]}{lead.lastName[0]}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate leading-tight">
                              {lead.firstName} {lead.lastName}
                          </p>
                          {/* <p className="text-[10px] text-gray-400 truncate font-medium">
                              {lead.email}
                          </p> */}
                        </div>
                      </div>
                    </div>

                    {/* Department Column */}
                    <div className="pr-4 text-right">
                        <span className="text-[13px] font-medium text-gray-600">
                            {lead.departmentId || 'General'}
                        </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
>>>>>>> origin/chigozim-track
