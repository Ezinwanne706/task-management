'use client';

import React from 'react';
import Card from './Card';
import Calendar from '../ui/Calendar';

export default function DepartmentMetrics() {
	const departments = [
		{ name: 'Technology', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Marketing', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Sales', completion: 43, onTime: 43, status: 'warning' },
		{ name: 'Customer Success', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Finance', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Operations', completion: 87, onTime: 92, status: 'normal' },
	];

	return (
		<Card
			width='w-full'
			padding='p-6 md:p-10' // Slightly reduced padding on mobile
			borderRadius='rounded-[16px]'
			className='bg-white border border-[#EAECF0] shadow-sm'
		>
			{/* Main Header */}
			<div className='flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-12 gap-4'>
				<Calendar
					variant='header'
					label='Department Performance Metrics'
				/>
				<Calendar
					variant='button'
					label='This week'
				/>
			</div>

			{/* Department List */}
			<div className='space-y-12 md:space-y-16'>
				{departments.map((dept, idx) => (
					<div
						key={idx}
						className='flex flex-col gap-6 md:gap-8 group'
					>
						{/* WHERE THE FIX HAPPENED: Flex column on mobile, row on medium screens */}
						<div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
							{/* Department Name Tag */}
							<div className='self-start px-5 py-2 border border-[#EAECF0] rounded-2xl bg-white shadow-sm transition-all group-hover:border-[#1D58D8]/30 group-hover:shadow-md'>
								<span className='text-[14px] font-medium text-[#475467]'>
									{dept.name}
								</span>
							</div>

							{/* Stats Row - Added justify-between on mobile to spread stats */}
							<div className='flex justify-between md:justify-end gap-6 text-[13px] md:text-[14px] font-bold text-[#101828]'>
								<span className='flex gap-2'>
									<span className='font-medium text-gray-400'>Completion:</span>
									{dept.completion}%
								</span>
								<span className='flex gap-2'>
									<span className='font-medium text-gray-400'>On-time:</span>
									{dept.onTime}%
								</span>
							</div>
						</div>

						{/* Progress Bars Grid */}
						<div className='grid grid-cols-1 md:grid-cols-2 gap-y-6 md:gap-x-20 lg:gap-x-32'>
							<MetricBar
								label='Completion Rate'
								value={dept.completion}
								status={dept.status}
							/>
							<MetricBar
								label='On-time Delivery'
								value={dept.onTime}
								status={dept.status}
							/>
						</div>

						{/* Divider */}
						{idx !== departments.length - 1 && (
							<div className='w-full h-[1px] bg-[#F2F4F7] mt-1 -mb-6 md:-mb-9' />
						)}
					</div>
				))}
			</div>
		</Card>
	);
}

function MetricBar({
	label,
	value,
	status,
}: {
	label: string;
	value: number;
	status: string;
}) {
	const isWarning = status === 'warning';
	const [width, setWidth] = React.useState(0);

	React.useEffect(() => {
		const timer = setTimeout(() => {
			setWidth(value);
		}, 100);
		return () => clearTimeout(timer);
	}, [value]);

	return (
		<div className='flex flex-col w-full'>
			<span className='text-[14px] text-[#475467] font-medium mb-1.5'>
				{label}
			</span>
			<div className='w-full bg-[#F2F4F7] rounded-full h-[10px] md:h-[12px] overflow-hidden'>
				<div
					className='h-full rounded-full transition-all duration-1000 ease-out'
					style={{
						width: `${width}%`,
						backgroundColor: isWarning ? '#F04438' : '#4482F6',
						backgroundImage:
							'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
						backgroundSize: '25px 25px',
					}}
				/>
			</div>
		</div>
	);
}
