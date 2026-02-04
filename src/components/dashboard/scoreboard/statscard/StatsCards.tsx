// components/dashboard/stats-cards/StatsCards.tsx
'use client';

import { CheckCircle, Clock, Calendar, AlertCircle } from 'lucide-react';

interface StatsCardsProps {
	variant?: 'empty' | 'populated';
}

const emptyStats = [
	{
		label: 'Tasks Completed',
		value: '0',
		icon: CheckCircle,
		color: 'text-gray-900',
		iconBg: 'bg-gray-100',
	},
	{
		label: 'Tasks Due Today',
		value: '0',
		icon: Clock,
		color: 'text-gray-900',
		iconBg: 'bg-gray-100',
	},
	{
		label: 'Upcoming Deadlines',
		value: '0',
		icon: Calendar,
		color: 'text-gray-900',
		iconBg: 'bg-gray-100',
	},
	{
		label: 'Overdue Tasks',
		value: '0',
		icon: AlertCircle,
		color: 'text-gray-900',
		iconBg: 'bg-gray-100',
	},
];

const populatedStats = [
	{
		label: 'Tasks Completed',
		value: '2',
		icon: CheckCircle,
		color: 'text-green-500',
		iconBg: 'bg-green-100',
	},
	{
		label: 'Tasks Due Today',
		value: '2',
		icon: Clock,
		color: 'text-blue-500',
		iconBg: 'bg-blue-100',
	},
	{
		label: 'Upcoming Deadlines',
		value: '15',
		icon: Calendar,
		color: 'text-purple-500',
		iconBg: 'bg-purple-100',
	},
	{
		label: 'Overdue Tasks',
		value: '15',
		icon: AlertCircle,
		color: 'text-red-500',
		iconBg: 'bg-red-100',
	},
];

export default function StatsCards({ variant = 'populated' }: StatsCardsProps) {
	const stats = variant === 'empty' ? emptyStats : populatedStats;

	return (
		<div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
			{stats.map((stat) => {
				const Icon = stat.icon;
				return (
					<div
						key={stat.label}
						className='bg-white rounded-2xl border border-gray-200 p-5 hover:shadow-sm transition-shadow'
						style={{
							width: variant === 'empty' ? '168px' : 'auto',
							height: variant === 'empty' ? '213px' : 'auto',
							borderRadius: '16px',
						}}
					>
						<div className='flex flex-col h-full'>
							{/* Icon at top */}
							<div className={`p-3 rounded-xl ${stat.iconBg} w-fit mb-4`}>
								<Icon className={`w-6 h-6 ${stat.color}`} />
							</div>

							{/* Value and label */}
							<div className='flex-grow flex flex-col justify-center'>
								<p className='text-3xl font-bold text-gray-900 mb-2'>
									{stat.value}
								</p>
								<p className='text-sm text-gray-500'>{stat.label}</p>
							</div>

							{/* Progress bar - only in populated state */}
							{variant === 'populated' && (
								<div className='mt-4'>
									<div className='h-1.5 w-full bg-gray-100 rounded-full overflow-hidden'>
										<div
											className={`h-full ${stat.iconBg
												.replace('bg-', 'bg-')
												.replace('-100', '-500')}`}
											style={{ width: '75%' }}
										/>
									</div>
								</div>
							)}
						</div>
					</div>
				);
			})}
		</div>
	);
}
