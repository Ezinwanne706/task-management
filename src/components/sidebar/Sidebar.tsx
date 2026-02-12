// 'use client';

// import React, { useState, useEffect } from 'react';
// import Image from 'next/image';
// import Link from 'next/link';
// import { usePathname } from 'next/navigation';
// import { ChevronLeft, ChevronRight, Menu, X } from 'lucide-react';
// import { useSidebar } from '@/providers/sidebar-provider';
// import { cn } from '@/lib/utils';

// interface NavigationItem {
// 	name: string;
// 	icon: string;
// 	href: string;
// }

// const navigationItems: NavigationItem[] = [
// 	{ name: 'Dashboard', icon: '/Widget.svg', href: '/dashboard' },
// 	{ name: 'Team Leads', icon: '/Check-task.svg', href: '/dashboard/teamleads' },
// 	{ name: 'Workspaces', icon: '/Check-task.svg', href: '/dashboard/project' },
// 	{
// 		name: 'Tasks Overview',
// 		icon: '/Workshop.svg',
// 		href: '/dashboard/my-tasks',
// 	},
// 	{ name: 'Reports', icon: '/Reports.svg', href: '/dashboard/reports' },
// 	{
// 		name: 'Staff Management',
// 		icon: '/Workshop.svg',
// 		href: '/dashboard/staffManagement',
// 	},
// ];

// const bottomItems: NavigationItem[] = [
// 	{ name: 'Support', icon: '/Support.svg', href: '/dashboard/support' },
// 	{ name: 'Settings', icon: '/Settings1.svg', href: '/dashboard/settings' },
// 	{ name: 'Logout', icon: '/Logout-5.svg', href: '/dashboard/logout' },
// ];

// export default function Sidebar() {
// 	const pathname = usePathname();
// 	const { collapsed, toggleSidebar } = useSidebar();
// 	const [mobileOpen, setMobileOpen] = useState(false);
// 	const [mounted, setMounted] = useState(false);

// 	// Ensure component is mounted to prevent hydration mismatch from browser extensions
// 	useEffect(() => {
// 		setMounted(true);
// 	}, []);

// 	const isActive = (href: string) => {
// 		if (href === '/dashboard') {
// 			return pathname === '/dashboard';
// 		}
// 		return pathname?.startsWith(href);
// 	};

// 	const handleMobileToggle = () => {
// 		setMobileOpen(!mobileOpen);
// 	};

// 	const EXPANDED_WIDTH = 272;
// 	const COLLAPSED_WIDTH = 88;

// 	// Avoid rendering interactive elements that extensions might touch until mounted
// 	if (!mounted) return null;

// 	return (
// 		<>
// 			{/* Mobile Menu Button */}
// 			<button
// 				onClick={handleMobileToggle}
// 				suppressHydrationWarning
// 				className='md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors'
// 				aria-label='Toggle sidebar'
// 			>
// 				<Menu className='w-6 h-6 text-gray-700' />
// 			</button>

// 			{/* Desktop Sidebar */}
// 			<aside
// 				className={cn(
// 					'hidden md:flex md:flex-col h-screen bg-white border-r border-gray-200',
// 					'shadow-[0px_4px_24px_0px_rgba(0,0,0,0.08)]',
// 					'transition-all duration-300 ease-in-out fixed top-0 left-0 z-40',
// 					collapsed ? `w-[${COLLAPSED_WIDTH}px]` : `w-[${EXPANDED_WIDTH}px]`,
// 				)}
// 				style={{
// 					width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
// 				}}
// 			>
// 				<div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100'>
// 					{!collapsed ? (
// 						<div className='flex items-center gap-3'>
// 							<div className='w-10 h-10 flex items-center justify-center'>
// 								<Image
// 									src='/Protrack.svg'
// 									alt='Logo'
// 									width={32}
// 									height={32}
// 								/>
// 							</div>
// 							<div className='flex flex-col'>
// 								<span className='text-xl font-normal text-gray-900 leading-tight'>
// 									ProTrack
// 								</span>
// 								<span className='text-sm font-normal text-gray-900 leading-tight'>
// 									Executive View
// 								</span>
// 							</div>
// 						</div>
// 					) : (
// 						<div className='w-10 h-10 flex items-center justify-center mx-auto'>
// 							<Image
// 								src='/Protrack.svg'
// 								alt='Logo'
// 								width={24}
// 								height={24}
// 							/>
// 						</div>
// 					)}

// 					<button
// 						onClick={toggleSidebar}
// 						suppressHydrationWarning
// 						className='absolute w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200 bg-white border border-gray-300 hover:bg-gray-50 top-6 right-[-16px] shadow-sm'
// 					>
// 						{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
// 					</button>
// 				</div>

// 				<nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto'>
// 					{navigationItems.map((item) => {
// 						const active = isActive(item.href);
// 						return (
// 							<Link
// 								key={item.name}
// 								href={item.href}
// 								className={cn(
// 									'flex items-center rounded-[10px] p-3 transition-all duration-200 group relative',
// 									active
// 										? 'bg-[#dddde2] text-gray-900'
// 										: 'text-gray-600 hover:bg-gray-50',
// 									collapsed ? 'justify-center' : '',
// 								)}
// 							>
// 								{active && !collapsed && (
// 									<div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' />
// 								)}
// 								<Image
// 									src={item.icon}
// 									alt={item.name}
// 									width={20}
// 									height={20}
// 									className={active ? 'opacity-100' : 'opacity-70'}
// 								/>
// 								{!collapsed && (
// 									<span className='ml-3 text-sm font-medium'>{item.name}</span>
// 								)}
// 							</Link>
// 						);
// 					})}
// 				</nav>

// 				<div className='px-4 pb-6 space-y-2'>
// 					{bottomItems.map((item) => (
// 						<Link
// 							key={item.name}
// 							href={item.href}
// 							className={cn(
// 								'flex items-center rounded-[10px] p-3 transition-all duration-200',
// 								item.name === 'Logout'
// 									? 'text-red-600 hover:bg-red-50'
// 									: 'text-gray-600 hover:bg-gray-50',
// 								collapsed ? 'justify-center' : '',
// 							)}
// 						>
// 							<Image
// 								src={item.icon}
// 								alt={item.name}
// 								width={20}
// 								height={20}
// 							/>
// 							{!collapsed && (
// 								<span className='ml-3 text-sm font-medium'>{item.name}</span>
// 							)}
// 						</Link>
// 					))}
// 				</div>
// 			</aside>

// 			{/* Mobile Sidebar Overlay */}
// 			{mobileOpen && (
// 				<div
// 					className='fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden transition-opacity'
// 					onClick={handleMobileToggle}
// 				/>
// 			)}

// 			{/* Mobile Sidebar */}
// 			<aside
// 				className={cn(
// 					'fixed top-0 left-0 h-screen bg-white shadow-2xl z-50 flex flex-col',
// 					'transition-transform duration-300 ease-in-out md:hidden',
// 					mobileOpen ? 'translate-x-0' : '-translate-x-full',
// 					'w-[280px] max-w-[80%]',
// 				)}
// 			>
// 				<div className='h-[72px] flex-shrink-0 flex items-center justify-between px-6 border-b border-gray-100'>
// 					<div className='flex items-center gap-3'>
// 						<Image
// 							src='/Protrack.svg'
// 							alt='Logo'
// 							width={32}
// 							height={32}
// 						/>
// 						<span className='text-xl font-normal text-gray-900'>ProTrack</span>
// 					</div>
// 					<button
// 						onClick={handleMobileToggle}
// 						className='p-2 rounded-full hover:bg-gray-100'
// 					>
// 						<X className='w-5 h-5 text-gray-600' />
// 					</button>
// 				</div>

// 				<nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto'>
// 					{navigationItems.map((item) => {
// 						const active = isActive(item.href);
// 						return (
// 							<Link
// 								key={item.name}
// 								href={item.href}
// 								onClick={handleMobileToggle}
// 								className={cn(
// 									'flex items-center rounded-[10px] p-3 transition-colors relative',
// 									active ? 'bg-[#dddde2] text-gray-900' : 'text-gray-600',
// 								)}
// 							>
// 								<Image
// 									src={item.icon}
// 									alt={item.name}
// 									width={20}
// 									height={20}
// 									className={active ? 'opacity-100' : 'opacity-70'}
// 								/>
// 								<span className='ml-3 text-sm font-medium'>{item.name}</span>
// 								{active && (
// 									<div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' />
// 								)}
// 							</Link>
// 						);
// 					})}
// 				</nav>

// 				<div className='px-4 pb-6 space-y-2 border-t border-gray-100 pt-4'>
// 					{bottomItems.map((item) => (
// 						<Link
// 							key={item.name}
// 							href={item.href}
// 							onClick={handleMobileToggle}
// 							className={cn(
// 								'flex items-center rounded-[10px] p-3 transition-colors',
// 								item.name === 'Logout'
// 									? 'text-red-600 hover:bg-red-50'
// 									: 'text-gray-600',
// 							)}
// 						>
// 							<Image
// 								src={item.icon}
// 								alt={item.name}
// 								width={20}
// 								height={20}
// 							/>
// 							<span className='ml-3 text-sm font-medium'>{item.name}</span>
// 						</Link>
// 					))}
// 				</div>
// 			</aside>
// 		</>
// 	);
// }


'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react';
import { useSidebar } from '@/providers/sidebar-provider';
import { cn } from '@/lib/utils';
import HydrationSafeButton from '../ui/HydrationSafeButton';

// Define navigation items with proper types
interface NavigationItem {
  name: string;
  icon: string; 
  href: string;
}

const navigationItems: NavigationItem[] = [
  { name: 'Dashboard', icon: '/Widget.svg', href: '/dashboard' },
  { name: 'Team Leads', icon: '/Check-task.svg', href: '/dashboard/teamleads' },
  { name: 'Workspaces', icon: '/Check-task.svg', href: '/dashboard/project' },
  { name: 'Tasks Overview', icon: '/Workshop.svg', href: '/dashboard/my-tasks' },
  { name: 'Reports', icon: '/Reports.svg', href: '/dashboard/reports' },
  { name: 'Staff Management', icon: '/Workshop.svg', href: '/dashboard/staffManagement' },
];

const bottomItems: NavigationItem[] = [
  { name: 'Support', icon: '/Support.svg', href: '/dashboard/support' },
  { name: 'Settings', icon: '/Settings1.svg', href: '/dashboard/settings' },
  { name: 'Logout', icon: '/Logout-5.svg', href: '/dashboard/logout' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { collapsed, toggleSidebar } = useSidebar();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname?.startsWith(href);
  };

  const handleMobileToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const EXPANDED_WIDTH = 272;
  const COLLAPSED_WIDTH = 88;

  return (
    <>
      {/* Mobile Menu Button - Fixed with suppressHydrationWarning */}
      <HydrationSafeButton
        onClick={handleMobileToggle}
        className='md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors'
        aria-label='Toggle sidebar'
      >
        <Menu className='w-6 h-6 text-gray-700' />
      </HydrationSafeButton>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:flex md:flex-col h-screen bg-white border-r border-gray-200',
          'shadow-[0px_4px_24px_0px_rgba(0,0,0,0.08)]',
          'transition-all duration-300 ease-in-out fixed top-0 left-0 z-40',
          collapsed ? `w-[${COLLAPSED_WIDTH}px]` : `w-[${EXPANDED_WIDTH}px]`
        )}
        style={{
          width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
        }}
        suppressHydrationWarning={true}
      >
        <div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100' suppressHydrationWarning={true}>
          {!collapsed ? (
            <div className='flex items-center gap-3' suppressHydrationWarning={true}>
              <div className='w-10 h-10 flex items-center justify-center' suppressHydrationWarning={true}>
                <Image src='/Protrack.svg' alt='Logo' width={32} height={32} />
              </div>
              <div className='flex flex-col' suppressHydrationWarning={true}>
                <span className='text-xl font-normal text-gray-900 leading-tight'>ProTrack</span>
                <span className='text-sm font-normal text-gray-900 leading-tight'>Executive View</span>
              </div>
            </div>
          ) : (
            <div className='w-10 h-10 flex items-center justify-center mx-auto' suppressHydrationWarning={true}>
              <Image src='/Protrack.svg' alt='Logo' width={24} height={24} />
            </div>
          )}

          {/* Collapse/Expand Button - THIS WAS THE MAIN ISSUE (line 97-104) */}
          <HydrationSafeButton
            onClick={toggleSidebar}
            className='absolute w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200 bg-white border border-gray-300 hover:bg-gray-50 top-6 right-[-16px] shadow-sm'
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </HydrationSafeButton>
        </div>

        <nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto' suppressHydrationWarning={true}>
          {navigationItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center rounded-[10px] p-3 transition-all duration-200 group relative',
                  active ? 'bg-[#dddde2] text-gray-900' : 'text-gray-600 hover:bg-gray-50',
                  collapsed ? 'justify-center' : ''
                )}
                suppressHydrationWarning={true}
              >
                {active && !collapsed && (
                  <div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' suppressHydrationWarning={true} />
                )}
                <Image src={item.icon} alt={item.name} width={20} height={20} className={active ? 'opacity-100' : 'opacity-70'} />
                {!collapsed && <span className='ml-3 text-sm font-medium' suppressHydrationWarning={true}>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className='px-4 pb-6 space-y-2' suppressHydrationWarning={true}>
          {bottomItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center rounded-[10px] p-3 transition-all duration-200',
                item.name === 'Logout' ? 'text-red-600 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50',
                collapsed ? 'justify-center' : ''
              )}
              suppressHydrationWarning={true}
            >
              <Image src={item.icon} alt={item.name} width={20} height={20} />
              {!collapsed && <span className='ml-3 text-sm font-medium' suppressHydrationWarning={true}>{item.name}</span>}
            </Link>
          ))}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className='fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden transition-opacity'
          onClick={handleMobileToggle}
          suppressHydrationWarning={true}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-screen bg-white shadow-2xl z-50 flex flex-col',
          'transition-transform duration-300 ease-in-out md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          'w-[280px] max-w-[80%]'
        )}
        suppressHydrationWarning={true}
      >
        <div className='h-[72px] flex-shrink-0 flex items-center justify-between px-6 border-b border-gray-100' suppressHydrationWarning={true}>
          <div className='flex items-center gap-3' suppressHydrationWarning={true}>
            <Image src='/Protrack.svg' alt='Logo' width={32} height={32} />
            <span className='text-xl font-normal text-gray-900' suppressHydrationWarning={true}>ProTrack</span>
          </div>
          <HydrationSafeButton onClick={handleMobileToggle} className='p-2 rounded-full hover:bg-gray-100' aria-label='Close menu'>
            <X className='w-5 h-5 text-gray-600' />
          </HydrationSafeButton>
        </div>

        <nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto' suppressHydrationWarning={true}>
          {navigationItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleMobileToggle}
                className={cn(
                  'flex items-center rounded-[10px] p-3 transition-colors relative',
                  active ? 'bg-[#dddde2] text-gray-900' : 'text-gray-600'
                )}
                suppressHydrationWarning={true}
              >
                <Image src={item.icon} alt={item.name} width={20} height={20} className={active ? 'opacity-100' : 'opacity-70'} />
                <span className='ml-3 text-sm font-medium' suppressHydrationWarning={true}>{item.name}</span>
                {active && (
                  <div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' suppressHydrationWarning={true} />
                )}
              </Link>
            );
          })}
        </nav>

        <div className='px-4 pb-6 space-y-2 border-t border-gray-100 pt-4' suppressHydrationWarning={true}>
          {bottomItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={handleMobileToggle}
              className={cn(
                'flex items-center rounded-[10px] p-3 transition-colors',
                item.name === 'Logout' ? 'text-red-600 hover:bg-red-50' : 'text-gray-600'
              )}
              suppressHydrationWarning={true}
            >
              <Image src={item.icon} alt={item.name} width={20} height={20} />
              <span className='ml-3 text-sm font-medium' suppressHydrationWarning={true}>{item.name}</span>
            </Link>
          ))}
        </div>
      </aside>
    </>
  );
}