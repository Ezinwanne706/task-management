'use client';

import React from 'react';
import Card from './Card';
import ViewAllButton from './ViewAllButton';
import ActivityItem from './ActivityItem';
import Image from 'next/image';

export default function TeamActivityFeed() {
	const activities = [
		{
			name: 'Chinedum Odili',
			action: 'completed task',
			task: 'Q4 Technology Roadmap Review',
			time: '12 mins ago',
			avatar: '/Avatar (2).svg',
		},
		{
			name: 'Abigail Odutayo',
			action: 'added a new task',
			task: 'Design System v2.0',
			time: '12 mins ago',
			avatar: '/Avatar (3).svg',
		},
		{
			name: 'Chinedum Odili',
			action: 'completed task',
			task: 'Q4 Technology Roadmap Review',
			time: '12 mins ago',
			avatar: '/Avatar (4).svg',
		},
		{
			name: 'Abigail Odutayo',
			action: 'added a new task',
			task: 'Design System v2.0',
			time: '12 mins ago',
			avatar: '/Avatar (2).svg',
		},
		{
			name: 'Chinedum Odili',
			action: 'completed task',
			task: 'Q4 Technology Roadmap Review',
			time: '12 mins ago',
			avatar: '/Avatar (3).svg',
		},
		{
			name: 'Abigail Odutayo',
			action: 'added a new task',
			task: 'Design System v2.0',
			time: '12 mins ago',
			avatar: '/Avatar (4).svg',
		},
	];

	return (
		<Card
			width='w-full'
			height='h-full'
			padding='p-6'
			borderRadius='rounded-2xl'
			className='bg-white border border-[#EAECF0] shadow-sm flex flex-col'
		>
			<div className='flex justify-between items-center mb-6 shrink-0'>
				<div className='flex items-center gap-2'>
					<div className='p-1.5 rounded'>
						<Image
							src='/Calendar13.svg'
							width={24}
							height={24}
							alt='Bell'
							className='object-contain'
						/>
					</div>

					<h2 className='font-bold text-xl text-[#101828]'>
						Team Activity Feed
					</h2>
				</div>
				<ViewAllButton
					href='#'
					customColor='#1D58D8'
				/>
			</div>

			<div className='flex-grow flex flex-col justify-between overflow-hidden'>
				{activities.map((activity, idx) => (
					<ActivityItem
						key={idx}
						{...activity}
					/>
				))}
			</div>
		</Card>
	);
}
