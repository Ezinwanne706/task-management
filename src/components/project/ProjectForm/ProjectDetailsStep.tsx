'use client';

import { Calendar, ChevronDown } from 'lucide-react';
import { useRef } from 'react';
import { Field } from 'formik';
import { PriorityBadge } from '@/components/common/StatusBadge';

interface Props {
	formData: any;
	handleInputChange: (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => void;
}

const mapPriorityToBadge = (priority: string): 'LOW' | 'MID' | 'HIGH' => {
	switch (priority?.toLowerCase()) {
		case 'high':
			return 'HIGH';
		case 'mid':
			return 'MID';
		case 'low':
		default:
			return 'LOW';
	}
};

export default function ProjectDetailsStep({
	formData,
	handleInputChange,
}: Props) {
	const deadlineInputRef = useRef<HTMLInputElement>(null);

	const handleCalendarClick = () => {
		deadlineInputRef.current?.showPicker?.() ||
			deadlineInputRef.current?.click();
	};

	return (
		<div className='space-y-6'>
			<div className='border border-gray-200 bg-gray-200 p-6 rounded-b-sm'>
				<div className='flex items-center mb-2'>
					<img
						src='/Page Facing Up.svg'
						alt='Details'
						className='w-12 h-12 mr-4 flex-shrink-0'
					/>
					<h2 className='text-2xl font-bold text-gray-900'>
						Project Information
					</h2>
				</div>
				<p className='text-sm text-gray-600'>
					Fill in the basic details. You can update later.
				</p>
			</div>

			<div className='space-y-7'>
				{/* Project Name */}
				<div>
					<label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>
						Project Name
					</label>
					<Field
						as='input'
						type='text'
						name='title'
						placeholder='e.g. Website Redesign'
						onChange={handleInputChange}
						className='block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base placeholder:text-gray-300 outline-none transition'
					/>
				</div>

				{/* Description */}
				<div>
					<label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>
						Description
					</label>
					<Field
						as='textarea'
						name='description'
						rows={4}
						placeholder='Enter project description...'
						onChange={handleInputChange}
						className='block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base placeholder:text-gray-300 outline-none transition'
					/>
				</div>

				<div className='grid grid-cols-1 gap-8 sm:grid-cols-2'>
					{/* Deadline */}
					<div>
						<label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>
							Deadline
						</label>
						<div className='relative'>
							<Field
								innerRef={deadlineInputRef}
								type='date'
								name='deadline'
								onChange={handleInputChange}
								className={`
                      block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base pr-12 cursor-pointer transition-all outline-none
                      [&::-webkit-calendar-picker-indicator]:opacity-0
                      [&::-webkit-calendar-picker-indicator]:pointer-events-none
                      ${!formData.deadline ? 'text-transparent' : 'text-gray-900'}
                `}
							/>

							{!formData.deadline && (
								<span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none text-base'>
									Select due date
								</span>
							)}

							<Calendar
								onClick={handleCalendarClick}
								className='absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 cursor-pointer hover:text-gray-600 transition-colors'
							/>
						</div>
					</div>

					{/* Priority */}
					<div>
						<label className='block text-sm font-bold text-gray-700 mb-2 ml-1'>
							Priority
						</label>
						<div className='relative'>
							<div className='absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none'>
								<PriorityBadge priority={mapPriorityToBadge(formData.priority)} />
							</div>

							<Field
								as='select'
								name='priority'
								onChange={handleInputChange}
								className='block w-full rounded-xl border-2 border-gray-200 p-4 shadow-sm text-base bg-white appearance-none cursor-pointer outline-none transition'
							>
								<option value='low'>Low</option>
								<option value='mid'>Mid</option>
								<option value='high'>High</option>
							</Field>
							<ChevronDown className='absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none' />
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}