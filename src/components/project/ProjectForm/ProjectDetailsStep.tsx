import { Calendar } from 'lucide-react';
import { useRef } from 'react';

interface Props {
  formData: any;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
}

export default function ProjectDetailsStep({ formData, handleInputChange }: Props) {
  const deadlineInputRef = useRef<HTMLInputElement>(null);

  const handleCalendarClick = () => {
    deadlineInputRef.current?.showPicker?.() || deadlineInputRef.current?.click();
  };

  return (
    <div className='space-y-6'>
      <div className='border border-gray-200 bg-gray-200 p-4'>
        <div className='flex items-center mb-2'>
          <img src='/Page Facing Up.svg' alt='Details' className='w-10 h-10 mr-4 flex-shrink-0' />
          <h2 className='text-2xl font-bold text-gray-900'>Project Details</h2>
        </div>
        <p className='text-sm text-gray-600'>Fill in the basic details. You can update later.</p>
      </div>

      <div className='space-y-6'>
        <div>
          <label className='block text-sm font-medium text-gray-700'>Project Name</label>
          <input
            type='text'
            name='projectName'
            value={formData.projectName}
            onChange={handleInputChange}
            className='mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm'
            required
          />
        </div>
        <div>
          <label className='block text-sm font-medium text-gray-700'>Description</label>
          <textarea
            name='description'
            rows={4}
            value={formData.description}
            onChange={handleInputChange}
            className='mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm'
          />
        </div>
        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
          <div>
            <label className='block text-sm font-medium text-gray-700'>Deadline</label>
            <div className='relative'>
              <input
                ref={deadlineInputRef}
                type='date'
                name='deadline'
                value={formData.deadline}
                onChange={handleInputChange}
                className='mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm pr-10'
                required
              />
              <Calendar
                onClick={handleCalendarClick}
                className='absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 hover:text-gray-600 cursor-pointer'
              />
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700'>Priority</label>
            <select
              name='priority'
              value={formData.priority}
              onChange={handleInputChange}
              className='mt-1 block w-full rounded-md border-2 border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm'
              required
            >
              <option value=''>Select Priority</option>
              <option value='low'>Low</option>
              <option value='mid'>Mid</option>
              <option value='high'>High</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}