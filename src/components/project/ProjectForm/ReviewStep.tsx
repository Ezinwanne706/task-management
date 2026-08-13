'use client';

import { Calendar, Flag, CheckCircle, Layers } from 'lucide-react';
import { useUser } from '@/context/UserContext';

interface ReviewStepProps {
  formData: any;
  users: any[];
}

export default function ReviewStep({ formData, users }: ReviewStepProps) {
  const { realUser } = useUser(); 

  const getPriorityBadge = () => {
    switch (formData.priority) {
      case 'high':
        return {
          color: 'bg-red-50 border-red-100 text-red-700',
          icon: 'text-red-600 fill-red-600',
          label: 'High',
        };
      case 'mid':
        return {
          color: 'bg-amber-50 border-amber-100 text-amber-700',
          icon: 'text-amber-600 fill-amber-600',
          label: 'Mid',
        };
      case 'low':
      default:
        return {
          color: 'bg-green-50 border-green-100 text-green-700',
          icon: 'text-green-600 fill-green-600',
          label: 'Low',
        };
    }
  };

  const badge = getPriorityBadge();

  return (
    <div className='space-y-6'>
      {/* Header section */}
      <div className='border border-gray-200 bg-gray-200 p-6 rounded-b-sm'>
        <div className='flex items-center mb-2'>
          <CheckCircle className='w-12 h-12 mr-4 text-gray-900 flex-shrink-0' />
          <h2 className='text-2xl font-bold text-gray-900'>
            Review & Confirm
          </h2>
        </div>
        <p className='text-sm text-gray-600'>
          Please confirm project details before submitting.
        </p>
      </div>

      <div className='space-y-7 px-1'>
        {/* Project Details Group */}
        <div className='space-y-6 p-6 rounded-xl border-2 border-gray-100 bg-white shadow-sm'>
          <div>
            <label className='block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1'>
              Project Name
            </label>
            <p className='text-lg font-bold text-gray-900'>{formData.title || 'Untitled Project'}</p>
          </div>

          <div>
            <label className='block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1'>
              Description
            </label>
            <p className='text-base text-gray-600 leading-relaxed'>
              {formData.description || 'No description provided.'}
            </p>
          </div>

          <div className='grid grid-cols-1 gap-8 sm:grid-cols-2 pt-2'>
            <div>
              <label className='block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2'>
                Deadline
              </label>
              <div className='flex items-center text-gray-900 font-bold'>
                <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                {formData.deadline || 'No deadline set'}
              </div>
            </div>
            <div>
              <label className='block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2'>
                Priority
              </label>
              <div className={`inline-flex items-center px-3 py-1 rounded-lg border ${badge.color}`}>
                <Flag className={`h-3.5 w-3.5 mr-2 ${badge.icon}`} />
                <span className='text-sm font-bold'>{badge.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Approval Level Group */}
        <div className='p-6 rounded-xl border-2 border-gray-100 bg-white shadow-sm'>
          <label className='block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3'>
            Approval Level
          </label>
          {formData.approvalLevelId ? (
            <div className='flex items-start gap-4'>
              <div className='w-10 h-10 rounded-full bg-blue-50 border-2 border-blue-100 shadow-sm flex items-center justify-center shrink-0'>
                <Layers className='w-4 h-4 text-blue-600' />
              </div>
              <div className='flex-1 min-w-0'>
                <p className='text-base font-bold text-gray-900'>
                  {formData.approvalLevelType || 'Selected Level'}
                </p>
                <div className='flex flex-wrap gap-1.5 mt-2'>
                  {formData.approvalLevelGroupNames && formData.approvalLevelGroupNames.length > 0 ? (
                    formData.approvalLevelGroupNames.map((name: string, idx: number) => (
                      <span
                        key={idx}
                        className='inline-flex items-center px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-[11px] font-medium'
                      >
                        {name}
                      </span>
                    ))
                  ) : (
                    <span className='text-xs text-gray-400 italic'>No groups linked to this level</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className='p-4 border-2 border-dashed border-gray-100 rounded-xl text-center'>
              <p className='text-sm text-gray-400 font-medium'>No approval level selected</p>
            </div>
          )}
        </div>

        {/* Project Members Group */}
        <div>
          <label className='block text-sm font-bold text-gray-700 mb-4 ml-1'>
            Project Members ({formData.teamLeads.length})
          </label>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            {formData.teamLeads.length > 0 ? (
              formData.teamLeads.map((id: string) => {
                const lead = users.find(u => u.id === id);
                const isCreator = id === realUser?.userId;

                return (
                  <div key={id} className={`flex items-center p-4 border-2 rounded-xl bg-white transition-colors ${isCreator ? 'border-indigo-100' : 'border-gray-100 hover:border-gray-200'}`}>
                    <div className='w-10 h-10 rounded-full bg-gray-100 border-2 border-white shadow-sm flex items-center justify-center text-xs font-bold mr-4 text-gray-500'>
                      {lead?.firstName?.[0]}{lead?.lastName?.[0]}
                    </div>
                    <div className='truncate flex-1'>
                      <div className='flex items-center gap-2'>
                        <p className='text-sm font-bold text-gray-900 truncate'>
                          {lead?.firstName} {lead?.lastName}
                        </p>
                        {isCreator && (
                          <span className='px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter bg-indigo-600 text-white'>
                            Creator
                          </span>
                        )}
                      </div>
                      <p className='text-[11px] text-gray-500 truncate font-medium tracking-tight'>
                        { lead?.email}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className='col-span-2 p-6 border-2 border-dashed border-gray-100 rounded-xl text-center'>
                <p className='text-sm text-gray-400 font-medium'>No members selected</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}