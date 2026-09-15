'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSidebar } from '@/providers/sidebar-provider';
import { routeConfigs } from '@/lib/routes';
import { SearchInput, ProfileMenu, MobileMenuButton } from '@/components/dashboard/header/HeaderComponents';

export default function Header() {
    const pathname = usePathname();
    const { collapsed, toggleSidebar } = useSidebar();
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const routeConfig = routeConfigs[pathname] || {
        title: 'Dashboard',
        showSearch: true,
    };

    const getSidebarWidth = () => {
        if (isMobile) return 0;
        return collapsed ? 88 : 272;
    };

    return (
        <>
            <header
                className='bg-white fixed top-0 z-30 w-full lg:w-[calc(100%-var(--sidebar-width))] lg:left-(--sidebar-width) border-b border-gray-200'
                style={
                    {
                        '--sidebar-width': `${getSidebarWidth()}px`,
                    } as React.CSSProperties
                }
            >
                <div className='flex items-center justify-between h-16 lg:h-18 px-4 md:px-6 lg:px-8'>
                    <div className='flex items-center gap-3 md:gap-6 flex-1 min-w-0'>
                        <MobileMenuButton toggleSidebar={toggleSidebar} />
                    </div>

                    {routeConfig.showSearch && (
                        <div className='hidden lg:flex items-center flex-1 max-w-md mx-8'>
                            <SearchInput />
                        </div>
                    )}

                    <div className='flex items-center gap-2 md:gap-4 shrink-0'>
                        {routeConfig.showSearch && (
                            <div className='lg:hidden'>
                                <SearchInput />
                            </div>
                        )}
                        <ProfileMenu />
                    </div>
                </div>
            </header>

            <div className='h-16 lg:h-18' />
        </>
    );
}