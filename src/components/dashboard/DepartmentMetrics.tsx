'use client';

import React from 'react';
import Card from './Card';
import Image from 'next/image';
import Calendar from '../ui/Calendar';

export default function DepartmentMetrics() {
	const departments = [
		{ name: 'Technology', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Marketing', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Sales', completion: 43, onTime: 43, status: 'warning' },
		{ name: 'Customer Success', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Technology', completion: 87, onTime: 92, status: 'normal' },
		{ name: 'Technology', completion: 87, onTime: 92, status: 'normal' },
	];

	const handleDateSelect = () => {
		console.log('Open date picker for departments');
		// Your date picker logic here
	};

	return (
		<Card
			width='w-full'
			padding='p-8 md:p-10'
			borderRadius='rounded-[16px]'
			className='bg-white border border-[#EAECF0] shadow-sm'
		>
		{/* Main Header in DepartmentMetrics.tsx */}
<div className='flex items-center justify-between mb-12'>
  {/* The title with the blue icon box */}
  <Calendar
    variant='header'
    label='Department Performance Metrics'
  />

  {/* The actual dropdown button */}
  <button onClick={() => console.log("Dropdown toggled")}>
	<Calendar
	  variant='button'
	  label='This week'
	/>
  </button>
</div>

			{/* Spaced Department List */}
			<div className='space-y-16'>
				{departments.map((dept, idx) => (
					<div
						key={idx}
						className='flex flex-col gap-8 group'
					>
						{/* Header Row: Spaced Tag and Totals */}
						<div className='flex justify-between items-center'>
							<div className='px-5 py-2 border border-[#EAECF0] rounded-2xl bg-white shadow-sm transition-all group-hover:border-[#1D58D8]/30 group-hover:shadow-md'>
								<span className='text-[14px] font-medium text-[#475467]'>
									{dept.name}
								</span>
							</div>

							<div className='flex gap-6 text-[14px] font-bold text-[#101828]'>
								<span>Completion: {dept.completion}%</span>
								<span>On-time: {dept.onTime}%</span>
							</div>
						</div>

						{/* Side-by-Side Metric Bars with wide central gutter */}
						<div className='grid grid-cols-1 md:grid-cols-2 gap-x-20 lg:gap-x-32'>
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

						{/* Horizontal Divider Line */}
						{idx !== departments.length - 1 && (
							<div className='w-full h-[1px] bg-[#F2F4F7] mt-4' />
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

	return (
		<div className='flex flex-col gap-3 w-full'>
			<span className='text-[14px] text-[#475467] font-medium'>{label}</span>
			<div className='w-full bg-[#F2F4F7] rounded-full h-[12px] overflow-hidden'>
				<div
					className='h-full rounded-full animate-stripes transition-all duration-1000 ease-out'
					style={{
						width: `${value}%`,
						backgroundColor: isWarning ? '#F04438' : '#4482F6',
						backgroundImage:
							'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
						backgroundSize: '16px 16px',
					}}
				/>
			</div>
		</div>
	);
}
