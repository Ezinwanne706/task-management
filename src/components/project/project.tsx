'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, AlignCenter, LayoutGrid, ListFilter } from 'lucide-react';
import ProjectDashboard from './project/ProjectDashboard';


export default function Project() {
	const [hasProjects, setHasProjects] = useState(false);
	const [statusOpen, setStatusOpen] = useState(false);
	const [roleOpen, setRoleOpen] = useState(false);

	const statusRef = useRef<HTMLDivElement>(null);
	const roleRef = useRef<HTMLDivElement>(null);

	// Close dropdowns when clicking outside
	useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
				setStatusOpen(false);
			}
			if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
				setRoleOpen(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	// If "View Project Card" was clicked → show the dashboard
	if (hasProjects) {
		return <ProjectDashboard />;
	}

	return (
		<div className='min-h-screen bg-gray-50 py-6 sm:px-6 md:px-8 lg:px-10'>
			<div className='mx-auto max-w-7xl'>
				{/* HEADER */}
				<div className='flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'>
					{/* LEFT SECTION */}
					<div className='flex-1'>
						<div className='mb-2 flex items-center gap-2 sm:gap-3'>
							<div className='relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10'>
								<Image
									src='/project.svg'
									alt='Project icon'
									fill
									className='object-contain'
									priority
									sizes='(max-width: 640px) 32px, (max-width: 768px) 36px, 40px'
								/>
							</div>
							<h1 className='text-xl font-bold text-gray-800 sm:text-2xl md:text-3xl'>
								Projects
							</h1>
						</div>
						<p className='text-sm text-gray-500 sm:text-base'>
							You're viewing projects you're currently part of
						</p>
					</div>

					{/* RIGHT SECTION - Filters + View Project Card Button */}
					<div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center'>
						<button
							onClick={() => setHasProjects(true)}
							className='flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:w-auto sm:px-5 sm:py-2.5 md:px-6 md:py-3 md:text-base'
						>
							<LayoutGrid className='h-4 w-4 sm:h-5 sm:w-5' />
							View Project Card
						</button>
						{/* STATUS FILTER */}
						<div
							ref={statusRef}
							className='relative w-full sm:w-auto'
						>
							<button
								onClick={() => setStatusOpen((prev) => !prev)}
								className='flex w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'
							>
								<span className='flex items-center gap-2'>
									<ListFilter className='h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5' />
									<span className='whitespace-nowrap'>Status</span>
								</span>
								<ChevronDown
									className={`h-4 w-4 transition-transform sm:h-4 sm:w-4 md:h-5 md:w-5 ${
										statusOpen ? 'rotate-180' : ''
									}`}
								/>
							</button>

							{statusOpen && (
								<div className='absolute left-0 z-20 mt-2 w-full min-w-[180px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg sm:left-auto sm:right-0 sm:w-48 md:w-52'>
									{['Active', 'Pending', 'Completed'].map((status) => (
										<button
											key={status}
											onClick={() => setStatusOpen(false)}
											className='w-full px-4 py-3 text-left text-sm hover:bg-gray-50 sm:py-2.5 sm:text-sm md:py-3 md:text-base'
										>
											{status}
										</button>
									))}
								</div>
							)}
						</div>

						{/* ROLE FILTER */}
						<div
							ref={roleRef}
							className='relative w-full sm:w-auto'
						>
							<button
								onClick={() => setRoleOpen((prev) => !prev)}
								className='flex w-full items-center justify-between gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:px-4 sm:text-sm md:px-4 md:py-3 md:text-base'
							>
								<span className='flex items-center gap-2'>
									<ListFilter className='h-4 w-4 sm:h-4 sm:w-4 md:h-5 md:w-5' />
									<span className='whitespace-nowrap'>Role</span>
								</span>
								<ChevronDown
									className={`h-4 w-4 transition-transform sm:h-4 sm:w-4 md:h-5 md:w-5 ${
										roleOpen ? 'rotate-180' : ''
									}`}
								/>
							</button>

							{roleOpen && (
								<div className='absolute left-0 z-20 mt-2 w-full min-w-[180px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg sm:left-auto sm:right-0 sm:w-48 md:w-52'>
									{['Admin', 'Member', 'Viewer'].map((role) => (
										<button
											key={role}
											onClick={() => setRoleOpen(false)}
											className='w-full px-4 py-3 text-left text-sm hover:bg-gray-50 sm:py-2.5 sm:text-sm md:py-3 md:text-base'
										>
											{role}
										</button>
									))}
								</div>
							)}
						</div>

						{/* Optional: Create Project link (kept from original File 1) */}
						<Link href='/dashboard/project/create-project'>
							<button className='flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-gray-800 sm:w-auto sm:px-5 sm:py-2.5 md:px-6 md:py-3 md:text-base'>
								+ Create Project
							</button>
						</Link>
					</div>
				</div>

				{/* EMPTY STATE */}
				<div className='mt-8 flex min-h-[50vh] flex-col items-center justify-center text-center sm:mt-12 md:mt-16 lg:min-h-[60vh]'>
					<div className='relative mb-6 h-[120px] w-[150px] sm:h-[140px] sm:w-[180px] md:h-[160px] md:w-[200px] lg:h-[180px] lg:w-[220px]'>
						<Image
							src='/Emptyproject.svg'
							alt='No projects'
							fill
							className='object-contain opacity-80'
							priority
						/>
					</div>
					<h2 className='text-lg font-medium text-gray-900 sm:text-xl md:text-2xl'>
						You don't belong to any project yet
					</h2>
					<p className='mt-2 max-w-xs text-sm text-gray-500 sm:max-w-sm sm:text-base md:max-w-md md:mt-3'>
						Projects you belong to will be shown here once you're added.
						<br />
						Click "View Project Card" to see the dashboard preview.
					</p>
				</div>
			</div>
		</div>
	);
}
