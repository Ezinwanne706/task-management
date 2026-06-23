/* eslint-disable @typescript-eslint/no-unused-vars */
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
    { name: 'Users', icon: '/Workshop.svg', href: '/dashboard/teamleads' },
    { name: 'Projects', icon: '/Folder copy.svg', href: '/dashboard/project' },
    { name: 'My Tasks', icon: '/Document Add-2.svg', href: '/dashboard/my-tasks' },
    { name: 'Reports', icon: '/reports.svg', href: '/dashboard/reports' },
    { name: 'Approvals', icon: '/Check Square.svg', href: '/dashboard/approval' },
];

const bottomItems: NavigationItem[] = [
    { name: 'Roles & Permissions', icon: '/Roles.svg', href: '/dashboard/roles' },
    { name: 'Support', icon: '/support.svg', href: '/dashboard/support' },
    { name: 'Settings', icon: '/Settings1.svg', href: '/dashboard/settings' },
    { name: 'Logout', icon: '/Logout-5.svg', href: '/dashboard/logout' },
];

// const CreateNewSection = memo(({ 
//     isMobile, 
//     collapsed, 
//     onNewTaskClick,
//     onNewProjectClick,
//     onCreateDeptClick,
//     onItemClick 
// }: { 
//     isMobile: boolean; 
//     collapsed: boolean;
//     onNewTaskClick: () => void;
//     onNewProjectClick: () => void;
//     onCreateDeptClick: () => void;
//     onItemClick?: () => void;
// }) => {
//     const [isHovered, setIsHovered] = useState(false);
//     const showFull = isMobile || !collapsed;

//     const handleTaskClick = () => {
//         onNewTaskClick();
//         onItemClick?.();
//     };

//     const handleProjectClick = () => {
//         onNewProjectClick();
//         onItemClick?.();
//     };

//     const handleDeptClick = () => {
//         onCreateDeptClick();
//         onItemClick?.();
//     };

//     return (
//         <div 
//             className="mb-4"
//             onMouseEnter={() => !isMobile && setIsHovered(true)}
//             onMouseLeave={() => !isMobile && setIsHovered(false)}
//         >
//             <div
//                 className={cn(
//                     'flex items-center transition-all duration-200 shadow-sm cursor-pointer select-none border-2 border-gray-100',
//                     'bg-white text-black hover:bg-gray-50',
//                     showFull ? 'justify-between px-4 py-3.5 rounded-xl' : 'justify-center p-3.5 rounded-xl'
//                 )}
//             >
//                 {showFull && <span className="text-sm font-semibold tracking-tight">Create New</span>} 
//                 <Plus className={cn("w-5 h-5 stroke-[2.5px] text-white bg-black rounded-md p-0.5", !showFull && "mx-auto")} />
//             </div>

//             {showFull && (
//                 <div className={cn(
//                     'transition-all duration-300 ease-in-out overflow-hidden',
//                     (isMobile || isHovered) ? 'max-h-48 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'
//                 )}>
//                     <div className="bg-white border border-gray-100 rounded-2xl shadow-sm py-2">
//                         <button 
//                             onClick={handleTaskClick}
//                             className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
//                         >
//                             <Image src='/Document Add-2.svg' alt='Task' width={16} height={16} priority />
//                             Task
//                         </button>
//                         <button 
//                             onClick={handleProjectClick}
//                             className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
//                         >
//                             <Image src='/Folder copy.svg' alt='Project' width={16} height={16} priority />
//                             Project
//                         </button>
//                         <button 
//                             onClick={handleDeptClick}
//                             className="w-full flex items-center gap-3 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
//                         >
//                             <Image src='/Ferris Wheel-2.svg' alt='Department' width={16} height={16} priority />
//                             Department
//                         </button>
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// });

// CreateNewSection.displayName = 'CreateNewSection';

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { collapsed, toggleSidebar } = useSidebar();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // Handle window resize and initial mobile detection
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
            if (window.innerWidth >= 768) {
                setMobileOpen(false);
            }
        };
        
        checkMobile();
        window.addEventListener('resize', checkMobile);
        
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Close mobile sidebar when route changes
    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    // Prevent body scroll when mobile sidebar is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [mobileOpen]);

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

    const handleMobileToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleLinkClick = () => {
        setMobileOpen(false);
    };

    const EXPANDED_WIDTH = 272;
    const COLLAPSED_WIDTH = 88;

    return (
        <>
            {/* Mobile Menu Button */}
            <button 
                onClick={handleMobileToggle} 
                className='md:hidden fixed top-4 left-4 z-50 p-2.5 bg-white rounded-xl shadow-lg border border-gray-200 hover:bg-gray-50 transition-all duration-200'
                aria-label="Toggle menu"
            >
                <Menu className='w-5 h-5 text-gray-700' suppressHydrationWarning/>
            </button>

            {/* Desktop Sidebar */}
            <aside
                className={cn(
                    'hidden md:flex md:flex-col h-screen bg-white border-r border-gray-200 transition-all duration-300 fixed top-0 left-0 z-40',
                    'shadow-[0px_4px_24px_0px_rgba(0,0,0,0.08)]'
                )}
                style={{ width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px` }}
            >
                <div className='h-18 flex items-center justify-between px-6 border-b border-gray-100 relative'>
                    {!collapsed ? (
                        <div className='flex items-center gap-3'>
                            <Image src='/Protrack.svg' alt='Logo' width={32} height={32} priority />
                            <span className='text-xl font-normal text-gray-900'>ProTrack</span>
                        </div>
                    ) : (
                        <div className='mx-auto'>
                            <Image src='/Protrack.svg' alt='Logo' width={28} height={28} priority />
                        </div>
                    )}
                    <button 
                        onClick={toggleSidebar} 
                        className='absolute w-8 h-8 flex items-center justify-center rounded-full bg-white border border-gray-300 top-6 -right-4 shadow-sm hover:bg-gray-50 transition-colors'
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    >
                        {collapsed ? <ChevronRight className='w-4 h-4 text-gray-600' /> : <ChevronLeft className='w-4 h-4 text-gray-600' />}
                    </button>
                </div>

                <nav className='flex-1 px-4 py-6 space-y-2 overflow-y-auto'>
                    {/* <CreateNewSection 
                        isMobile={false} 
                        collapsed={collapsed} 
                        onNewTaskClick={handleNewTaskRoute}
                        onNewProjectClick={handleNewProjectRoute}
                        onCreateDeptClick={handleCreateDeptRoute}
                    /> */}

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
                    {bottomItems.map((item) => {
                        const isLogout = item.name === 'Logout';
                        return (
                            <Link 
                                key={item.href} 
                                href={item.href} 
                                className={cn(
                                    'flex items-center rounded-[10px] p-3 transition-colors group',
                                    isLogout ? 'text-red-600 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50',
                                    collapsed ? 'justify-center' : ''
                                )}
                            >
                                <Image src={item.icon} alt="" width={20} height={20} />
                                {!collapsed && <span className='ml-3 text-sm font-medium whitespace-nowrap'>{item.name}</span>}
                            </Link>
                        );
                    })}
                </div>
            </aside>

            {/* Mobile Sidebar Drawer */}
            <>
                {/* Backdrop */}
                <div 
                    className={cn(
                        'fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300',
                        mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    )} 
                    onClick={handleMobileToggle} 
                />
                
                {/* Sidebar */}
                <aside 
                    className={cn(
                        'fixed top-0 left-0 h-full bg-white shadow-2xl z-50 md:hidden flex flex-col transition-transform duration-300 ease-in-out',
                        'w-70 sm:w-75'
                    )}
                    style={{ transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)' }}
                >
                    <div className='h-18 flex items-center justify-between px-6 border-b border-gray-100'>
                        <div className='flex items-center gap-3'>
                            <Image src='/Protrack.svg' alt='Logo' width={32} height={32} priority />
                            <span className='text-xl font-bold text-gray-900'>ProTrack</span>
                        </div>
                        <button 
                            onClick={handleMobileToggle} 
                            className='p-2 rounded-lg hover:bg-gray-100 transition-colors'
                            aria-label="Close menu"
                        >
                            <X className='w-5 h-5 text-gray-600' />
                        </button>
                    </div>
                    
                    <nav className='flex-1 px-4 py-6 overflow-y-auto'>
                        {/* <CreateNewSection 
                            isMobile={true} 
                            collapsed={false} 
                            onNewTaskClick={handleNewTaskRoute} 
                            onNewProjectClick={handleNewProjectRoute}
                            onCreateDeptClick={handleCreateDeptRoute}
                            onItemClick={handleLinkClick}
                        /> */}
                        
                        <div className='space-y-1'>
                            {navigationItems.map((item) => (
                                <Link 
                                    key={item.href} 
                                    href={item.href} 
                                    onClick={handleLinkClick}
                                    className={cn(
                                        'flex items-center rounded-xl p-3 transition-colors',
                                        isActive(item.href) ? 'bg-[#EFF4FF] text-gray-900' : 'text-gray-600 hover:bg-gray-50'
                                    )}
                                >
                                    <Image src={item.icon} alt="" width={20} height={20} />
                                    <span className='ml-3 text-sm font-medium'>{item.name}</span>
                                </Link>
                            ))}
                        </div>
                        
                        <div className='mt-6 pt-6 border-t border-gray-100 space-y-1'>
                            {bottomItems.map((item) => {
                                const isLogout = item.name === 'Logout';
                                return (
                                    <Link 
                                        key={item.href} 
                                        href={item.href} 
                                        onClick={handleLinkClick}
                                        className={cn(
                                            'flex items-center rounded-xl p-3 transition-colors',
                                            isLogout ? 'text-red-600 hover:bg-red-50' : 'text-gray-600 hover:bg-gray-50'
                                        )}
                                    >
                                        <Image src={item.icon} alt="" width={20} height={20} />
                                        <span className='ml-3 text-sm font-medium'>{item.name}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </nav>
                </aside>
            </>

            {/* Spacer for desktop layout */}
            <div className='hidden md:block shrink-0 transition-all duration-300' style={{ width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px` }} />
        </>
    );
}