'use client';

import React from 'react';
import Image from 'next/image';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import ViewMoreButton from './ViewMoreButton';

export default function TeamLeadCard({
	name,
	role,
	dept,
	teamMembers,
	activeProjects,
	overdueTasks,
	completionRate,
	avatar,
}: any) {
	const isOverdue = overdueTasks > 0;
	const [width, setWidth] = React.useState(0);

	React.useEffect(() => {
		// Animate from 0 to completionRate on mount
		const timer = setTimeout(() => {
			setWidth(completionRate);
		}, 100);
		return () => clearTimeout(timer);
	}, [completionRate]);

	return (
		<div className='py-6 border-b border-gray-100 last:border-0 group'>
			<div className='flex justify-between items-start mb-4'>
				<div className='flex gap-3'>
					<Avatar className='h-11 w-11 border border-gray-100 shadow-sm shrink-0'>
						<Image
							src={avatar}
							alt={name}
							fill
							className='object-cover'
						/>
						<AvatarFallback className='bg-gray-100 text-[#101828] text-[10px] font-bold'>
							{name
								.split(' ')
								.map((n: string) => n[0])
								.join('')}
						</AvatarFallback>
					</Avatar>

					<div className='flex flex-col'>
						<h3 className='text-[15px] font-bold text-[#101828] leading-tight'>
							{name}
						</h3>
						<p className='text-[12px] text-[#667085] mt-1'>{role}</p>
					</div>
				</div>

				<span className='px-3 py-1 bg-white border border-[#EAECF0] text-[12px] text-[#667085] rounded-lg shadow-sm font-medium'>
					{dept}
				</span>
			</div>

			<div className='flex items-center gap-4 text-[13px] text-[#667085] mb-5'>
				<div className='flex items-center gap-2'>
					<Image
						src='/TeamM.svg'
						width={14}
						height={14}
						alt=''
					/>
					{teamMembers} team members
				</div>
				<span className='text-gray-200'>|</span>
				<div className='flex items-center gap-2 text-[#22C556] font-medium'>
					<Image
						src='/ActivePro.svg'
						width={14}
						height={14}
						alt=''
					/>
					{activeProjects} active projects
				</div>
				{isOverdue && (
					<>
						<span className='text-gray-200'>|</span>
						<div className='flex items-center gap-2 text-[#DC2626] font-bold'>
							<Image
								src='/Danger Triangle.svg'
								width={14}
								height={14}
								alt=''
							/>
							{overdueTasks} overdue !
						</div>
					</>
				)}
			</div>

			<div className='space-y-3'>
				<div className='flex justify-between items-center text-[13px]'>
					<div className='flex items-center gap-2 text-[#667085]'>
						<Image
							src='/Bolt.svg'
							width={14}
							height={14}
							alt=''
						/>
						<span>Completion Rate</span>
					</div>
					<span
						className={`font-bold ${isOverdue ? 'text-[#DC2626]' : 'text-[#22C556]'}`}
					>
						{completionRate}%
					</span>
				</div>

				{/* Progress Bar Container - Ensuring it is fully rounded */}
				<div className='w-full bg-[#F2F4F7] rounded-full h-3 overflow-hidden'>
					<div
						className='h-full rounded-full transition-all duration-1000 ease-out'
						style={{
							width: `${width}%`,
							backgroundColor: isOverdue ? '#DC2626' : '#3B82F6',
							backgroundImage:
								'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
							backgroundSize: '25px 25px',
							animation: 'progress-stripe 1s linear infinite',
						}}
					/>
				</div>
			</div>

			<div className='mt-5'>
				<ViewMoreButton href='#' />
			</div>
		</div>
	);
}
