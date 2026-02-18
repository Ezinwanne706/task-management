'use client';

import { Member } from '../types';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

export default function MembersSection() {
	const members: Member[] = [
		{
			name: 'Bukola Alawiye',
			role: 'Lead, Product Development',
			avatar: 'https://i.pravatar.cc/100?u=bukola',
		},
		{
			name: 'Chinedum Odii',
			role: 'Lead, IT Innovation',
			avatar: 'https://i.pravatar.cc/100?u=chinedu',
		},
		{
			name: 'Odulu Amos',
			role: 'Lead, MCC',
			avatar: 'https://i.pravatar.cc/100?u=amos',
		},
		{
			name: 'Ugo Umeseaka',
			role: 'Chief Operating Officer',
			avatar: 'https://i.pravatar.cc/100?u=ugo',
		},
		{
			name: 'Chinelo Okafor',
			role: 'Senior Product Manager',
			avatar: 'https://i.pravatar.cc/100?u=chinelo',
		},
		{
			name: 'Emeka Nwosu',
			role: 'UX Designer',
			avatar: 'https://i.pravatar.cc/100?u=emeka',
		},
	];

	return (
		<div
			className='py-6'
			suppressHydrationWarning={true}
		>
			<h3
				className='text-xl font-semibold text-gray-900 mb-6'
				suppressHydrationWarning={true}
			>
				Members
			</h3>

			<div
				className='space-y-6'
				suppressHydrationWarning={true}
			>
				{members.map((member, index) => (
					<div
						key={index}
						className='flex items-center gap-3'
						suppressHydrationWarning={true}
					>
						<img
							src={member.avatar}
							alt={member.name}
							className='h-10 w-10 rounded-full object-cover'
							suppressHydrationWarning={true}
						/>
						<div
							className='flex-1 min-w-0'
							suppressHydrationWarning={true}
						>
							<p
								className='text-sm font-normal text-gray-900'
								suppressHydrationWarning={true}
							>
								{member.name}
							</p>
							<p
								className='text-xs text-gray-500'
								suppressHydrationWarning={true}
							>
								{member.role}
							</p>
						</div>
					</div>
				))}
			</div>

			{/* FIXED: See All Members button */}
			<HydrationSafeButton className='mt-6 flex items-center gap-2 group'>
				<span
					className='h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold border-2 border-white'
					suppressHydrationWarning={true}
				>
					+5
				</span>
				<span
					className='text-sm font-bold text-blue-600 group-hover:underline'
					suppressHydrationWarning={true}
				>
					See All Members
				</span>
			</HydrationSafeButton>
		</div>
	);
}
