// src/app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { redirect } from 'next/navigation';

import { SidebarProvider, useSidebar } from '@/providers/sidebar-provider';
import Sidebar from '@/components/sidebar/Sidebar';
import Header from '@/components/dashboard/header/Header';
import Dashboard from '@/components/dashboard/Dashboard';
import LeadsStatus from '@/components/teamleads/LeadsStatus';

/* ---------------- Dashboard Content ---------------- */

function DashboardContent() {
	const { collapsed } = useSidebar();
	const [isPopulated, setIsPopulated] = useState(false);

	const EXPANDED_WIDTH = 272;
	const COLLAPSED_WIDTH = 88;

	const handlePopulate = () => {
		setIsPopulated(true);
	};

	return (
		<div className='min-h-screen bg-gray-50 flex'>
			{/* Sidebar */}
			<Sidebar />

			{/* Main Content */}
			<div
				className='flex-1 transition-all duration-300 ease-in-out'
				style={{
					marginLeft: collapsed
						? `${COLLAPSED_WIDTH}px`
						: `${EXPANDED_WIDTH}px`,
				}}
			>
				{/* Header */}
				<Header />

				{/* Page Content */}
				<div className='min-h-[calc(100vh-72px)]'>
					<LeadsStatus />

					<Dashboard />
				</div>
			</div>
		</div>
	);
}

/* ---------------- Home Page ---------------- */

export default function HomePage() {
	useEffect(() => {
		redirect('/dashboard');
	}, []);

	return (
		<SidebarProvider>
			<div className='min-h-screen flex items-center justify-center'>
				<p>Redirecting to dashboard...</p>
			</div>
		</SidebarProvider>
	);
}
