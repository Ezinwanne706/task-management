// components/dashboard/stats-cards/StatsCards.tsx
'use client';

import Image from 'next/image';

interface StatsCardsProps {
	variant?: 'empty' | 'populated';
}

const emptyStats = [
	{
		label: 'Tasks Completed',
		value: '--',
		icon: '/Check Circle.svg',
		color: 'text-gray-400',
		bgColor: 'bg-gray-50',
	},
	{
		label: 'Tasks Due Today',
		value: '--',
		icon: '/Calendar (2).svg',
		color: 'text-gray-400',
		bgColor: 'bg-gray-50',
	},
	{
		label: 'Upcoming Deadlines',
		value: '--',
		icon: '/Clock Circle.svg',
		color: 'text-gray-400',
		bgColor: 'bg-gray-50',
	},
	{
		label: 'Overdue Tasks',
		value: '--',
		icon: '/Danger-Triangle.svg',
		color: 'text-gray-400',
		bgColor: 'bg-gray-50',
	},
];

const populatedStats = [
	{
		label: 'Tasks Completed',
		value: '2',
		icon: '/Check Circle.svg',
		// color: 'text-green-600',
		// bgColor: 'bg-green-50',
	},
	{
		label: 'Tasks Due Today',
		value: '2',
		icon: '/Calendar (2).svg',
		// color: 'text-blue-600',
		// bgColor: 'bg-blue-50',
	},
	{
		label: 'Upcoming Deadlines',
		value: '15',
		icon: '/Clock Circle.svg',
		// color: 'text-purple-600',
		// bgColor: 'bg-purple-50',
	},
	{
		label: 'Overdue Tasks',
		value: '15',
		icon: '/Danger-Triangle.svg',
		// color: 'text-red-600',
		// bgColor: 'bg-red-50',
	},
];

export default function StatsCards({ variant = 'populated' }: StatsCardsProps) {
	const stats = variant === 'empty' ? emptyStats : populatedStats;

	return (
		<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-2'>
			{stats.map((stat) => (
				<div
					key={stat.label}
					className={`${variant === 'empty' ? '' : ''} `}
				>
					<div className='flex flex-col'>
						{/* Top Row: Icon and Label (Aligned horizontally) */}
						<div className='flex items-center space-x-2'>
							<div className='relative w-5 h-5'>
								<Image
									src={stat.icon}
									alt={stat.label}
									width={20}
									height={20}
									className='object-contain'
								/>
							</div>

							{/* Label */}
							<p className='text-sm font-medium text-gray-700 whitespace-nowrap'>
								{stat.label}
							</p>
						</div>

						{/* Bottom Row: Value (Dashes) */}
						<p
							className={`text-2xl font-semibold text-center mt-1 text-gray-900`}
						>
							{stat.value}
						</p>
					</div>
				</div>
			))}
		</div>
	);
}
