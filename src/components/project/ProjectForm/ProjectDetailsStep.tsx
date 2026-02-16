'use client';
import { Calendar, ChevronDown, Flag } from 'lucide-react';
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

 
  const getPriorityBadge = () => {
    switch (formData.priority) {
      case 'high':
        return { color: 'bg-red-50 border-red-100 text-red-700', icon: 'text-red-600 fill-red-600', label: 'High' };
      case 'mid':
        return { color: 'bg-amber-50 border-amber-100 text-amber-700', icon: 'text-amber-600 fill-amber-600', label: 'Mid' };
      case 'low':
      default:
        return { color: 'bg-green-50 border-green-100 text-green-700', icon: 'text-green-600 fill-green-600', label: 'Low' };
    }
  };

  const badge = getPriorityBadge();

  return (
    <div className='space-y-6'>
      <div className='border border-gray-200 bg-gray-200 p-6'>
        <div className='flex items-center mb-2'>
          <img src='/Page Facing Up.svg' alt='Details' className='w-12 h-12 mr-4 flex-shrink-0' />
          <h2 className='text-2xl font-bold text-gray-900'>Project Information</h2>
        </div>
        <p className='text-sm text-gray-600'>Fill in the basic details. You can update later.</p>
      </div>

      <div className='space-y-7'>
        {/* Project Name */}
        <div>
          <label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>Project Name</label>
          <input
            type='text'
            name='projectName'
            placeholder="e.g. Website Redesign"
            value={formData.projectName}
            onChange={handleInputChange}
            className='block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base placeholder:text-gray-300'
          />
        </div>

        {/* Description */}
        <div>
          <label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>Description</label>
          <textarea
            name='description'
            rows={4}
            placeholder="Enter project description..."
            value={formData.description}
            onChange={handleInputChange}
            className='block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base placeholder:text-gray-300'
          />
        </div>

        <div className='grid grid-cols-1 gap-8 sm:grid-cols-2'>
          {/* Deadline */}
          <div>
            <label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>Deadline</label>
            <div className='relative'>
              <input
                ref={deadlineInputRef}
                type='date'
                name='deadline'
                value={formData.deadline}
                onChange={handleInputChange}
                className={`block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base pr-12 cursor-pointer transition-all ${
                  !formData.deadline ? 'text-transparent' : 'text-gray-900'
                }`}
              />
              
              {!formData.deadline && (
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none text-base">
                  Select due date
                </span>
              )}
              <Calendar
                onClick={handleCalendarClick}
                className='absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 cursor-pointer pointer-events-none'
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>Priority</label>
            <div className='relative'>
              
              <div className={`absolute left-3 top-1/2 -translate-y-1/2 flex items-center px-2 py-1 rounded-lg border pointer-events-none transition-colors ${badge.color}`}>
                <Flag className={`h-3.5 w-3.5 mr-1.5 transition-colors ${badge.icon}`} />
                <span className="text-sm font-medium">{badge.label}</span>
              </div>
              
              <select
                name='priority'
                value={formData.priority || 'low'}
                onChange={handleInputChange}
                className='block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base bg-white appearance-none cursor-pointer'
              >
                <option value="low">Low</option>
                <option value="mid">Mid</option>
                <option value="high">High</option>
              </select>
              <ChevronDown className='absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none' />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}