import { CheckCircle } from 'lucide-react';
import { mockLeads } from '../../teamleads/MockData';

interface Props {
  formData: any;
}

export default function ReviewStep({ formData }: Props) {
  return (
    <div className='space-y-6'>

      <div className='border border-gray-100 bg-white p-6 rounded-xl'>
        <div className='flex items-center mb-2'>
          <CheckCircle className='w-10 h-10 mr-4 text-blue-500' />
          <h2 className='text-2xl font-bold text-gray-900'>Review & Confirm</h2>
        </div>
        <p className='text-sm text-gray-500 ml-14'>Review project details provided and confirm to finalize.</p>
      </div>

      <div className='rounded-xl border border-gray-100 p-8 bg-white'>
        <h3 className='text-lg font-bold text-gray-900 mb-6'>Project Details</h3>
        <dl className='space-y-6'>
          <div>
            <dt className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-1'>Project Name</dt>
            <dd className='text-sm text-gray-900 font-medium'>{formData.projectName}</dd>
          </div>
          
          {formData.description && (
            <div>
              <dt className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-1'>Description</dt>
              <dd className='text-sm text-gray-600 leading-relaxed'>{formData.description}</dd>
            </div>
          )}

            <div>
              <dt className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-1'>Priority</dt>
              <dd className='text-sm text-gray-900 uppercase font-semibold'>{formData.priority}</dd>
            </div>
            <div>
              <dt className='text-xs font-bold text-gray-400 uppercase tracking-wider mb-1'>Deadline</dt>
              <dd className='text-sm text-gray-900 font-medium'>{formData.deadline}</dd>
            </div>
        </dl>
      </div>

      {formData.teamLeads.length > 0 && (
  <div className='rounded-xl border border-gray-100 p-8 bg-white'>
    <h3 className='text-lg font-bold text-gray-900 mb-6'>Team Leads</h3>
    <ul className='space-y-4'>
      {formData.teamLeads.map((email: string) => {
        const lead = mockLeads.find((l) => l.email === email);
        return (
          <li key={email} className='flex flex-col py-2 border-b border-gray-50 last:border-0'>
            <span className='text-sm font-bold text-gray-900'>
              {lead?.name || 'Unknown Member'}
            </span>
            <span className='text-xs text-gray-400'>
              {email}
            </span>
          </li>
        );
      })}
    </ul>
  </div>
)}
    </div>
  );
}