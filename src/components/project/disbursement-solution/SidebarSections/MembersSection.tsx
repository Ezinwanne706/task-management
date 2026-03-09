'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Member } from '../types';
import { getMembersByEmails } from './memberHelpers';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

interface MembersSectionProps {
	teamLeads?: string[]; // Array of emails
	maxDisplay?: number;
}

export default function MembersSection({
	teamLeads = [],
	maxDisplay = 5,
}: MembersSectionProps) {
	const [showAll, setShowAll] = useState(false);

	// Get members from emails using the helper
	const allMembers: Member[] =
		teamLeads.length > 0
			? getMembersByEmails(teamLeads)
			: [
					// Default fallback members
					{
						name: 'Chinedum Odii',
						role: 'Lead, IT Innovation',
						avatar: '/Profile-3.svg',
						email: 'chinedum.odii@redtechlimited.com',
						image: '/Profile-3.svg',
						projects: [],
					},
					{
						name: 'Busola Alao',
						role: 'Lead, Human Resources',
						avatar: '/Profile.svg',
						email: 'busola.alao@redtechlimited.com',
						image: '/Profile.svg',
						projects: [],
					},
					{
						name: 'David Akindele',
						role: 'Lead, Project Management',
						avatar: '/Profile-3.svg',
						email: 'david.akindele@redtechlimited.com',
						image: '/Profile-3.svg',
						projects: [],
					},
				];

	const displayedMembers = showAll
		? allMembers
		: allMembers.slice(0, maxDisplay);
	const remainingCount = allMembers.length - maxDisplay;

	return (
		<div id='project-members'
			className='py-6'
			suppressHydrationWarning={true}
		>
			<div className='flex items-center justify-between mb-6'>
				<h3
					className='text-xl font-semibold text-gray-900'
					suppressHydrationWarning={true}
				>
					Members
				</h3>
				<span className='text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full'>
					{allMembers.length}
				</span>
			</div>

			<div
				className='space-y-6'
				suppressHydrationWarning={true}
			>
				{displayedMembers.map((member, index) => (
					<div
						key={index}
						className='flex items-center gap-3'
						suppressHydrationWarning={true}
					>
						<img
							src={member.avatar}
							alt={member.name}
							className='h-10 w-10 rounded-full object-cover border-2 border-gray-100'
							suppressHydrationWarning={true}
						/>
						<div
							className='flex-1 min-w-0'
							suppressHydrationWarning={true}
						>
							<p
								className='text-sm font-semibold text-gray-900 truncate'
								suppressHydrationWarning={true}
							>
								{member.name}
							</p>
							<p
								className='text-xs text-gray-500 truncate'
								suppressHydrationWarning={true}
							>
								{member.role}
							</p>
						</div>
					</div>
				))}
			</div>

			{/* Show "See All" button only if there are more members than maxDisplay */}
			{allMembers.length > maxDisplay && (
				<HydrationSafeButton
					onClick={() => setShowAll(!showAll)}
					className='mt-6 flex items-center gap-2 group w-full justify-center'
				>
					{!showAll ? (
						<>
							<span
								className='h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold border-2 border-white group-hover:bg-blue-100 transition-colors'
								suppressHydrationWarning={true}
							>
								+{remainingCount}
							</span>
							<span className='text-sm font-bold text-blue-600 group-hover:underline flex items-center gap-1'>
								See All Members <ChevronDown size={16} />
							</span>
						</>
					) : (
						<>
							<span className='text-sm font-bold text-blue-600 group-hover:underline flex items-center gap-1'>
								Show Less <ChevronUp size={16} />
							</span>
						</>
					)}
				</HydrationSafeButton>
			)}
		</div>
	);
}
