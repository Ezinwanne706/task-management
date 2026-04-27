/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { memo, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Menu, Plus, X } from 'lucide-react';
import { useSidebar } from '@/providers/sidebar-provider';
import { cn } from '@/lib/utils';

interface NavigationItem {
	name: string;
	icon: string;
	href: string;
}

const navigationItems: NavigationItem[] = [
	{ name: 'Dashboard', icon: '/Widget.svg', href: '/dashboard' },
	{
		name: 'Departments',
		icon: '/Ferris Wheel-2.svg',
		href: '/dashboard/departments',
	},
	{ name: 'Team Leads', icon: '/Workshop.svg', href: '/dashboard/teamleads' },
	{ name: 'Projects', icon: '/Folder copy.svg', href: '/dashboard/project' },
	{
		name: 'My Tasks',
		icon: '/Document Add-2.svg',
		href: '/dashboard/my-tasks',
	},
	{ name: 'Reports', icon: '/reports.svg', href: '/dashboard/reports' },
];

const bottomItems: NavigationItem[] = [
	{
		name: 'Roles & Permissions',
		icon: '/support.svg',
		href: '/dashboard/roles',
	},
	{ name: 'Support', icon: '/support.svg', href: '/dashboard/support' },
	{ name: 'Settings', icon: '/Settings1.svg', href: '/dashboard/settings' },
	{ name: 'Logout', icon: '/Logout-5.svg', href: '/dashboard/logout' },
];

const CreateNewSection = memo(
	({
		isMobile,
		collapsed,
		onNewTaskClick,
		onNewProjectClick,
		onCreateDeptClick,
		onCloseMobile,
	}: {
		isMobile: boolean;
		collapsed: boolean;
		onNewTaskClick: () => void;
		onNewProjectClick: () => void;
		onCreateDeptClick: () => void;
		onCloseMobile?: () => void;
	}) => {
		const [isHovered, setIsHovered] = useState(false);
		const showFull = isMobile || !collapsed;

		const handleTaskClick = () => {
			onNewTaskClick();
			if (onCloseMobile) onCloseMobile();
		};

		const handleProjectClick = () => {
			onNewProjectClick();
			if (onCloseMobile) onCloseMobile();
		};

		const handleDeptClick = () => {
			onCreateDeptClick();
			if (onCloseMobile) onCloseMobile();
		};

		return (
			<div
				className='mb-4'
				onMouseEnter={() => !isMobile && setIsHovered(true)}
				onMouseLeave={() => !isMobile && setIsHovered(false)}
			>
				<div
					className={cn(
						'flex items-center transition-all duration-200 shadow-sm cursor-pointer select-none border-2 border-gray-100',
						'bg-white text-black hover:bg-gray-50',
						showFull
							? 'justify-between px-4 py-3.5 rounded-xl'
							: 'justify-center p-3.5 rounded-xl',
					)}
				>
					{showFull && (
						<span className='text-sm font-semibold tracking-tight'>
							Create New
						</span>
					)}
					<Plus
						className={cn(
							'w-5 h-5 stroke-[2.5px] text-white bg-black rounded-md p-1',
							!showFull && 'mx-auto',
						)}
					/>
				</div>

				{showFull && (
					<div
						className={cn(
							'grid transition-all duration-300 ease-in-out overflow-hidden',
							isMobile || isHovered
								? 'grid-rows-[1fr] opacity-100 mt-2'
								: 'grid-rows-[0fr] opacity-0 mt-0',
						)}
					>
						<div className='min-h-0 bg-white border border-gray-100 rounded-2xl shadow-sm py-2'>
							<button
								onClick={handleTaskClick}
								className='w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors'
								suppressHydrationWarning
							>
								<Image
									src='/Document Add-2.svg'
									alt='Task'
									width={16}
									height={16}
									priority
								/>
								<span>Task</span>
							</button>
							<button
								onClick={handleProjectClick}
								className='w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors'
								suppressHydrationWarning
							>
								<Image
									src='/Folder copy.svg'
									alt='Project'
									width={16}
									height={16}
									priority
								/>
								<span>Project</span>
							</button>
							<button
								onClick={handleDeptClick}
								className='w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors'
								suppressHydrationWarning
							>
								<Image
									src='/Ferris Wheel-2.svg'
									alt='Department'
									width={16}
									height={16}
									priority
								/>
								<span>Department</span>
							</button>
						</div>
					</div>
				)}
			</div>
		);
	},
);

CreateNewSection.displayName = 'CreateNewSection';

export default function Sidebar() {
	const pathname = usePathname();
	const router = useRouter();
	const { collapsed, toggleSidebar } = useSidebar();
	const [mobileOpen, setMobileOpen] = useState(false);
	const [isMobile, setIsMobile] = useState(false);

	// Detect mobile screen size
	useEffect(() => {
		const checkMobile = () => {
			setIsMobile(window.innerWidth < 768);
		};
		checkMobile();
		window.addEventListener('resize', checkMobile);
		return () => window.removeEventListener('resize', checkMobile);
	}, []);

	// Close mobile sidebar when route changes
	useEffect(() => {
		setMobileOpen(false);
	}, [pathname]);

	const handleNewTaskRoute = () => {
		router.push('/dashboard/my-tasks?action=create');
	};

	const handleNewProjectRoute = () => {
		router.push('/dashboard/project?action=create');
	};

	const handleCreateDeptRoute = () => {
		router.push('/dashboard/departments');
	};

	const isActive = (href: string) => {
		if (href === '/dashboard') return pathname === '/dashboard';
		return pathname?.startsWith(href);
	};

	const handleMobileToggle = () => setMobileOpen(!mobileOpen);
	const handleCloseMobile = () => setMobileOpen(false);

	const EXPANDED_WIDTH = 272;
	const COLLAPSED_WIDTH = 88;

	return (
		<>
			{/* Mobile Menu Button */}
			<button
				onClick={handleMobileToggle}
				className='md:hidden fixed top-4 left-4 z-50 p-2.5 bg-white rounded-xl shadow-lg border border-gray-200 hover:bg-gray-50 transition-all active:scale-95'
				suppressHydrationWarning
			>
				<Menu className='w-5 h-5 text-gray-700' />
			</button>

			{/* Desktop Sidebar */}
			<aside
				className={cn(
					'hidden md:flex md:flex-col h-screen bg-white border-r border-gray-200 transition-all duration-300 fixed top-0 left-0 z-40',
					'shadow-[0px_4px_24px_0px_rgba(0,0,0,0.08)]',
				)}
				style={{
					width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
				}}
			>
				{/* Logo Section */}
				<div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100 relative'>
					{!collapsed ? (
						<div className='flex items-center gap-3'>
							<Image
								src='/Protrack.svg'
								alt='Logo'
								width={32}
								height={32}
								priority
							/>
							<span className='text-xl font-normal text-gray-900'>
								ProTrack
							</span>
						</div>
					) : (
						<div className='mx-auto'>
							<Image
								src='/Protrack.svg'
								alt='Logo'
								width={28}
								height={28}
								priority
							/>
						</div>
					)}
					<button
						onClick={toggleSidebar}
						className='absolute w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-300 top-1/2 -translate-y-1/2 right-[-16px] shadow-sm hover:bg-gray-50 transition-colors z-10'
						suppressHydrationWarning
					>
						{collapsed ? (
							<ChevronRight className='w-4 h-4 text-gray-600' />
						) : (
							<ChevronLeft className='w-4 h-4 text-gray-600' />
						)}
					</button>
				</div>

				{/* Navigation */}
				<nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-thin'>
					<CreateNewSection
						isMobile={false}
						collapsed={collapsed}
						onNewTaskClick={handleNewTaskRoute}
						onNewProjectClick={handleNewProjectRoute}
						onCreateDeptClick={handleCreateDeptRoute}
						onCloseMobile={undefined}
					/>

					{navigationItems.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className={cn(
								'flex items-center rounded-xl p-3 transition-all duration-200 group relative',
								isActive(item.href)
									? 'bg-[#EFF4FF] text-gray-900'
									: 'text-gray-600 hover:bg-gray-50',
								collapsed ? 'justify-center' : '',
							)}
							suppressHydrationWarning
						>
							{isActive(item.href) && !collapsed && (
								<div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full' />
							)}
							<Image
								src={item.icon}
								alt=''
								width={20}
								height={20}
								className={cn(
									'transition-opacity',
									isActive(item.href) ? 'opacity-100' : 'opacity-70',
									collapsed ? 'mx-auto' : '',
								)}
							/>
							{!collapsed && (
								<span className='ml-3 text-sm font-medium whitespace-nowrap'>
									{item.name}
								</span>
							)}
						</Link>
					))}
				</nav>

				{/* Bottom Items */}
				<div className='px-4 pb-6 space-y-1 border-t border-gray-100 pt-4'>
					{bottomItems.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							className={cn(
								'flex items-center rounded-xl p-3 transition-all duration-200 group',
								item.name === 'Logout'
									? 'text-red-600 hover:bg-red-50'
									: 'text-gray-600 hover:bg-gray-50',
								collapsed ? 'justify-center' : '',
							)}
							suppressHydrationWarning
						>
							<Image
								src={item.icon}
								alt=''
								width={20}
								height={20}
								className={collapsed ? 'mx-auto' : ''}
							/>
							{!collapsed && (
								<span className='ml-3 text-sm font-medium'>{item.name}</span>
							)}
						</Link>
					))}
				</div>
			</aside>

			{/* Mobile Sidebar */}
			<aside
				className={cn(
					'fixed top-0 left-0 h-full bg-white shadow-2xl z-50 transition-transform duration-300 ease-in-out md:hidden flex flex-col',
					mobileOpen ? 'translate-x-0' : '-translate-x-full',
				)}
				style={{ width: `${EXPANDED_WIDTH}px` }}
			>
				{/* Mobile Header */}
				<div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100'>
					<div className='flex items-center gap-3'>
						<Image
							src='/Protrack.svg'
							alt='Logo'
							width={32}
							height={32}
							priority
						/>
						<span className='text-xl font-normal text-gray-900'>ProTrack</span>
					</div>
					<button
						onClick={handleCloseMobile}
						className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
						suppressHydrationWarning
					>
						<X className='w-5 h-5 text-gray-600' />
					</button>
				</div>

				{/* Mobile Navigation */}
				<nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto'>
					<CreateNewSection
						isMobile={true}
						collapsed={false}
						onNewTaskClick={handleNewTaskRoute}
						onNewProjectClick={handleNewProjectRoute}
						onCreateDeptClick={handleCreateDeptRoute}
						onCloseMobile={handleCloseMobile}
					/>

					{navigationItems.map((item) => (
						<Link
							key={item.href}
							href={item.href}
							onClick={handleCloseMobile}
							className={cn(
								'flex items-center rounded-xl p-3 transition-all duration-200',
								isActive(item.href)
									? 'bg-[#EFF4FF] text-gray-900'
									: 'text-gray-600 hover:bg-gray-50',
							)}
							suppressHydrationWarning
						>
							<Image
								src={item.icon}
								alt=''
								width={20}
								height={20}
								className={isActive(item.href) ? 'opacity-100' : 'opacity-70'}
							/>
							<span className='ml-3 text-sm font-medium'>{item.name}</span>
						</Link>
					))}

					{/* Mobile Bottom Items */}
					<div className='pt-4 mt-4 border-t border-gray-100'>
						{bottomItems.map((item) => (
							<Link
								key={item.href}
								href={item.href}
								onClick={handleCloseMobile}
								className={cn(
									'flex items-center rounded-xl p-3 transition-all duration-200',
									item.name === 'Logout'
										? 'text-red-600 hover:bg-red-50'
										: 'text-gray-600 hover:bg-gray-50',
								)}
								suppressHydrationWarning
							>
								<Image
									src={item.icon}
									alt=''
									width={20}
									height={20}
								/>
								<span className='ml-3 text-sm font-medium'>{item.name}</span>
							</Link>
						))}
					</div>
				</nav>
			</aside>

			{/* Mobile Overlay */}
			<div
				className={cn(
					'fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden',
					mobileOpen
						? 'opacity-100 pointer-events-auto'
						: 'opacity-0 pointer-events-none',
				)}
				onClick={handleCloseMobile}
			/>

			{/* Spacer for content */}
			<div
				className='hidden md:block flex-shrink-0 transition-all duration-300'
				style={{
					width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
				}}
			/>
		</>
	);
}
