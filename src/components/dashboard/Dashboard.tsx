'use client';

import React from 'react';
import DashboardHeader from './DashboardHeader';
import OverviewSection from './OverviewSection';
import TeamLeadsOverview from './TeamLeadsOverview';
import TeamActivityFeed from './TeamActivityFeed';
import DepartmentMetrics from './DepartmentMetrics';

export default function Dashboard() {
	return (
		/* Ensuring the background matches the light gray from the Figma mockup */
		<div className='min-h-screen bg-[#F9FAFB] p-6 md:p-8 flex flex-col items-center'>
			{/* Max-width wrapper to keep everything centered and responsive */}
			<div className='w-full max-w-[1350px] space-y-8'>
				<DashboardHeader />

				<OverviewSection />

				{/* Responsive Grid: Stacks on mobile, 3:2 ratio on desktop */}
				<div className='grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start'>
					<TeamLeadsOverview />
					<TeamActivityFeed />
				</div>

				<DepartmentMetrics />
			</div>
		</div>
	);
}
