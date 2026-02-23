import { CheckCircle } from 'lucide-react';
import { mockLeads } from '../../teamleads/MockData';

interface Props {
  formData: any;
}

export default function ReviewStep({ formData }: Props) {
  return (
    <div className='space-y-6'>
      <div className='border border-gray-200 bg-gray-200 p-4 rounded-sm'>
        <div className='flex items-center mb-2'>
          <CheckCircle className='w-10 h-10 mr-4 text-gray-600' />
          <h2 className='text-2xl font-bold text-gray-900'>Review & Confirm</h2>
        </div>
        <p className='text-sm text-gray-600'>Review project details provided and Confirm. </p>
      </div>

      <div className='rounded-lg border border-gray-300 p-6 bg-gray-50'>
        <h3 className='text-lg font-medium text-gray-900 mb-4'>Project Details</h3>
        <dl className='space-y-4'>
          <div>
            <dt className='text-sm font-medium text-gray-500'>Project Name</dt>
            <dd className='text-sm text-gray-900'>{formData.projectName}</dd>
          </div>
          <div>
            <dt className='text-sm font-medium text-gray-500'>Priority</dt>
            <dd className='text-sm text-gray-900 uppercase'>{formData.priority}</dd>
          </div>
          <div>
            <dt className='text-sm font-medium text-gray-500'>Deadline</dt>
            <dd className='text-sm text-gray-900'>{formData.deadline}</dd>
          </div>
        </dl>
      </div>

      {formData.teamLeads.length > 0 && (
        <div className='rounded-lg border border-gray-300 p-6 bg-gray-50'>
          <h3 className='text-lg font-medium text-gray-900 mb-4'>Team Leads</h3>
          <ul className='space-y-2'>
            {formData.teamLeads.map((email: string) => (
              <li key={email} className='text-sm text-gray-900'>
                {mockLeads.find((l) => l.email === email)?.name} ({email})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}