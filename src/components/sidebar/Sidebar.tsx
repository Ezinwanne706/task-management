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
    { name: 'Departments', icon: '/Ferris Wheel-2.svg', href: '/dashboard/departments' },
    { name: 'Team Leads', icon: '/Workshop.svg', href: '/dashboard/teamleads' },
    { name: 'Projects', icon: '/Folder copy.svg', href: '/dashboard/project' },
    { name: 'My Tasks', icon: '/Document Add-2.svg', href: '/dashboard/my-tasks' },
    { name: 'Reports', icon: '/reports.svg', href: '/dashboard/reports' },
];

const bottomItems: NavigationItem[] = [
    { name: 'Roles & Permissions', icon: '/support.svg', href: '/dashboard/roles' },
    { name: 'Support', icon: '/support.svg', href: '/dashboard/support' },
    { name: 'Settings', icon: '/Settings1.svg', href: '/dashboard/settings' },
    { name: 'Logout', icon: '/Logout-5.svg', href: '/dashboard/logout' },
];

const CreateNewSection = memo(({ 
    isMobile, 
    collapsed, 
    onNewTaskClick,
    onNewProjectClick,
    onCreateDeptClick 
}: { 
    isMobile: boolean; 
    collapsed: boolean;
    onNewTaskClick: () => void;
    onNewProjectClick: () => void;
    onCreateDeptClick: () => void;
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const showFull = isMobile || !collapsed;

    return (
        <div 
            className="mb-4"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div
                className={cn(
                    'flex items-center transition-all duration-200 shadow-sm cursor-pointer select-none border-2 border-gray-100',
                    'bg-white text-black hover:bg-gray-50',
                    showFull ? 'justify-between px-4 py-3.5 rounded-xl' : 'justify-center p-3.5 rounded-xl'
                )}
            >
                {showFull && <span className="text-sm font-semibold tracking-tight">Create New</span>} 
                <Plus className={cn("w-5 h-5 stroke-[2.5px] text-white bg-black rounded-md", !showFull && "mx-auto")} />
            </div>

            {showFull && (
                <div className={cn(
                    'grid transition-all duration-300 ease-in-out overflow-hidden',
                    isHovered ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 mt-0'
                )}>
                    <div className="min-h-0 bg-white border border-gray-100 rounded-2xl shadow-sm py-2">
                        <button 
                            onClick={(e) => { e.stopPropagation(); onNewTaskClick(); }}
                            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            <div className=" flex items-center gap-3" />
                            <Image src='/Document Add-2.svg' alt='Logo' width={12} height={12} priority />
                            Task
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onNewProjectClick(); }}
                            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                           <div className=" flex items-center gap-3" />
                            <Image src='/Folder copy.svg' alt='Logo' width={12} height={12} priority />
                             Project
                        </button>
                        <button 
                            onClick={(e) => { e.stopPropagation(); onCreateDeptClick(); }}
                            className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            <div className=" flex items-center gap-3" />
                            <Image src='/Ferris Wheel-2.svg' alt='Logo' width={12} height={12} priority />
                            Department
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
});

CreateNewSection.displayName = 'CreateNewSection';

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { collapsed, toggleSidebar } = useSidebar();
    const [mobileOpen, setMobileOpen] = React.useState(false);

    const handleNewTaskRoute = () => {
        setMobileOpen(false);
        router.push('/dashboard/my-tasks?action=create');
    };

    const handleNewProjectRoute = () => {
        setMobileOpen(false);
        router.push('/dashboard/project?action=create');
    };

    const handleCreateDeptRoute = () => {
        setMobileOpen(false);
        router.push('/dashboard/departments');
    };

    const isActive = (href: string) => {
        if (href === '/dashboard') return pathname === '/dashboard';
        return pathname?.startsWith(href);
    };

    const handleMobileToggle = () => setMobileOpen(!mobileOpen);

    const EXPANDED_WIDTH = 272;
    const COLLAPSED_WIDTH = 88;

    return (
        <>
            <button onClick={handleMobileToggle} className='md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg border border-gray-200'>
                <Menu className='w-6 h-6 text-gray-700' suppressHydrationWarning/>
            </button>

            <aside
                className={cn(
                    'hidden md:flex md:flex-col h-screen bg-white border-r border-gray-200 transition-all duration-300 fixed top-0 left-0 z-40',
                    'shadow-[0px_4px_24px_0px_rgba(0,0,0,0.08)]'
                )}
                style={{ width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px` }}
            >
                <div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100 relative'>
                    {!collapsed ? (
                        <div className='flex items-center gap-3'>
                            <Image src='/Protrack.svg' alt='Logo' width={32} height={32} priority />
                            <span className='text-xl font-normal text-gray-900'>ProTrack</span>
                        </div>
                    ) : (
                        <div className='mx-auto'><Image src='/Protrack.svg' alt='Logo' width={24} height={24} priority /></div>
                    )}
                    <button onClick={toggleSidebar} className='absolute w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-300 top-6 right-[-16px] shadow-sm hover:bg-gray-50 transition-colors'>
                        {collapsed ? <ChevronRight className='w-4 h-4 text-gray-600' /> : <ChevronLeft className='w-4 h-4 text-gray-600' />}
                    </button>
                </div>

                <nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto'>
                    <CreateNewSection 
                        isMobile={false} 
                        collapsed={collapsed} 
                        onNewTaskClick={handleNewTaskRoute}
                        onNewProjectClick={handleNewProjectRoute}
                        onCreateDeptClick={handleCreateDeptRoute}
                    />

                    {navigationItems.map((item) => (
                        <Link 
                            key={item.href} 
                            href={item.href} 
                            prefetch={false}
                            className={cn(
                                'flex items-center rounded-[10px] p-3 transition-colors group relative', 
                                isActive(item.href) ? 'bg-[#EFF4FF] text-gray-900' : 'text-gray-600 hover:bg-gray-50', 
                                collapsed ? 'justify-center' : ''
                            )}
                        >
                            {isActive(item.href) && !collapsed && <div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' />}
                            <Image src={item.icon} alt="" width={20} height={20} className={isActive(item.href) ? 'opacity-100' : 'opacity-70'} />
                            {!collapsed && <span className='ml-3 text-sm font-medium whitespace-nowrap'>{item.name}</span>}
                        </Link>
                    ))}
                </nav>

                <div className='px-4 pb-6 space-y-1'>
                    {bottomItems.map((item) => (
                        <Link key={item.href} href={item.href} className={cn('flex items-center rounded-[10px] p-3 group', item.name === 'Logout' ? 'text-red-600 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50', collapsed ? 'justify-center' : '')}>
                            <Image src={item.icon} alt="" width={20} height={20} />
                            {!collapsed && <span className='ml-3 text-sm font-medium'>{item.name}</span>}
                        </Link>
                    ))}
                </div>
            </aside>

            {/* Mobile Sidebar */}
            <aside className={cn('fixed top-0 left-0 h-screen bg-white shadow-xl z-50 transition-transform duration-300 md:hidden flex flex-col', mobileOpen ? 'translate-x-0' : '-translate-x-full')} style={{ width: `${EXPANDED_WIDTH}px` }}>
                <div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100'>
                    <div className='flex items-center gap-3'><Image src='/Protrack.svg' alt='Logo' width={32} height={32} /><span className='text-xl font-normal'>ProTrack</span></div>
                    <button onClick={handleMobileToggle}><X className='w-4 h-4 text-gray-600' /></button>
                </div>
                <nav className='flex-1 px-4 py-6 space-y-2'>
                    <CreateNewSection 
                        isMobile={true} 
                        collapsed={false} 
                        onNewTaskClick={handleNewTaskRoute} 
                        onNewProjectClick={handleNewProjectRoute}
                        onCreateDeptClick={handleCreateDeptRoute} 
                    />
                    {navigationItems.map((item) => (
                        <Link key={item.href} href={item.href} onClick={handleMobileToggle} className={cn('flex items-center rounded-[10px] p-3', isActive(item.href) ? 'bg-[#EFF4FF]' : '')}>
                            <Image src={item.icon} alt="" width={20} height={20} />
                            <span className='ml-3 text-sm font-medium'>{item.name}</span>
                        </Link>
                    ))}
                </nav>
            </aside>

            {mobileOpen && <div className='fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden' onClick={handleMobileToggle} />}
            <div className='hidden md:block flex-shrink-0 transition-all duration-300' style={{ width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px` }} />
        </>
    );
}
