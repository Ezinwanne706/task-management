'use client';

import React from 'react';
import Card from './Card';
import TeamLeadCard from './TeamLeadCard';
import ViewAllButton from './ViewAllButton';
import Image from 'next/image';

export default function TeamLeadsOverview() {
	const teamLeads = [
		{
			name: 'Chinedum Odii',
			role: 'Lead, IT Innovation',
			dept: 'Technology',
			teamMembers: 17,
			activeProjects: 2,
			overdueTasks: 0,
			completionRate: 87,
			avatar: '/Avatar (2).svg',
		},
		{
			name: 'Abigail Odutayo',
			role: 'Lead, Customer Success',
			dept: 'Customer Success',
			teamMembers: 17,
			activeProjects: 2,
			overdueTasks: 0,
			completionRate: 87,
			avatar: '/Avatar (3).svg',
		},
		{
			name: 'Habila Daniji',
			role: 'Lead, Sales & Marketing',
			dept: 'Marketing',
			teamMembers: 11,
			activeProjects: 2,
			overdueTasks: 3,
			completionRate: 87,
			avatar: '/Avatar (4).svg',
		},
	];

	return (
		<Card
			padding='p-8'
			borderRadius='rounded-2xl'
		>
			<div className='flex justify-between items-center mb-10'>
				<div className='flex items-center gap-3'>
					{/* Blue icon square container */}
					<div className='bg-[#1D58D8] w-8 h-8 rounded-lg flex items-center justify-center shrink-0'>
						<Image
							src='/Calendar-blue.svg'
							width={18}
							height={18}
							alt='Calendar'
							// If the icon is invisible, remove 'brightness-0 invert' temporarily
							// to see if it appears in blue first.
							className='object-contain'
						/>
					</div>
					<h2 className='font-bold text-[20px] text-[#101828]'>
						Team Leads Overview
					</h2>
				</div>
				<ViewAllButton href='#' />
			</div>

			<div className='flex flex-col'>
				{teamLeads.map((lead, idx) => (
					<TeamLeadCard
						key={idx}
						{...lead}
					/>
				))}
			</div>
		</Card>
	);
}
