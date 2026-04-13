'use client';

import { CheckCircle, Calendar, Shield } from 'lucide-react';

interface ReviewStepProps {
  formData: any;
  users: any[];
}

export default function ReviewStep({ formData, users }: ReviewStepProps) {
  return (
    <div className='space-y-6'>
      <div className='border bg-white p-6 rounded-xl shadow-sm flex items-center'>
        <CheckCircle className='w-10 h-10 mr-4 text-blue-500' />
        <div>
            <h2 className='text-2xl font-bold text-gray-900'>Review & Confirm</h2>
            <p className='text-sm text-gray-500'>Please confirm project details before submitting.</p>
        </div>
      </div>

      <div className='rounded-xl border p-8 bg-white shadow-sm space-y-6'>
        <div>
            <label className='text-xs font-bold text-gray-400 uppercase tracking-widest'>Project Name</label>
            <p className='text-lg font-bold text-gray-900'>{formData.title}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <div>
                <label className='text-xs font-bold text-gray-400 uppercase tracking-widest'>Priority</label>
                <div className='mt-1 uppercase text-sm font-bold'>{formData.priority}</div>
            </div>
            <div>
                <label className='text-xs font-bold text-gray-400 uppercase tracking-widest'>Deadline</label>
                <div className='mt-1 flex items-center text-sm font-medium'>
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                    {formData.deadline}
                </div>
            </div>
        </div>

        <div>
            <label className='text-xs font-bold text-gray-400 uppercase tracking-widest'>Team Members</label>
            <div className='mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3'>
                {formData.teamLeads.map((id: string) => {
                    const lead = users.find(u => u.id === id);
                    return (
                        <div key={id} className='flex items-center p-3 border rounded-lg bg-gray-50'>
                            <div className='w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold mr-3'>
                                {lead?.firstName[0]}{lead?.lastName[0]}
                            </div>
                            <div className='truncate'>
                                <p className='text-sm font-bold truncate'>{lead?.firstName} {lead?.lastName}</p>
                                <p className='text-[10px] text-gray-400 truncate'>{lead?.email}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );
}