// src/components/sidebar/Sidebar.tsx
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
  { name: 'Tasks Overview', icon: '/Workshop.svg', href: '/dashboard/taskOverview' },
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

  // Use exact Figma dimensions
  const EXPANDED_WIDTH = 272; // From Figma: sidebar width
  const COLLAPSED_WIDTH = 88; // Keep this for collapsed state

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={handleMobileToggle}
        className='md:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors'
        aria-label='Toggle sidebar'
      >
        <Menu className='w-6 h-6 text-gray-700' />
      </button>

      {/* Desktop Sidebar - Fixed with exact width */}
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
      >
        {/* Brand Header */}
        <div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100'>
          {!collapsed ? (
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 flex items-center justify-center'>
                <Image
                  src='/Protrack.svg'
                  alt='ProTrack Logo'
                  width={32}
                  height={32}
                  className='w-8 h-8'
                />
              </div>
              <div className='flex flex-col'>
                <span className='text-xl font-normal text-gray-900 leading-tight'>ProTrack</span>
                <span className='text-sm font-normal text-gray-900 leading-tight'>Executive View</span>
              </div>
            </div>
            
          ) : (
            <div className='w-10 h-10 flex items-center justify-center mx-auto'>
              <Image
                src='/Protrack.svg'
                alt='ProTrack Logo'
                width={24}
                height={24}
                className='w-6 h-6'
              />
            </div>
          )}

          {/* Collapse Button - Positioned to stick out on right side */}
          <button
            onClick={toggleSidebar}
            className={cn(
              'absolute w-8 h-8 flex items-center justify-center',
              'rounded-full transition-all duration-200',
              'bg-white border border-gray-300',
              'hover:bg-gray-50 hover:border-gray-400',
              'active:scale-95',
              'shadow-sm',
              // Position outside the sidebar
              'top-6',
              collapsed ? 'right-[-16px]' : 'right-[-16px]'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className='w-4 h-4 text-gray-600' />
            ) : (
              <ChevronLeft className='w-4 h-4 text-gray-600' />
            )}
          </button>
        </div>

        {/* Navigation - Main Items */}
        <nav className='flex-1 px-4 py-6 space-y-2'>
          {navigationItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center rounded-[10px] p-3',
                  'transition-all duration-200',
                  'group relative',
                  active
                    ? 'bg-[#dddde2] text-gray-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  collapsed ? 'justify-center' : ''
                )}
                title={collapsed ? item.name : ''}
              >
                {/* Active indicator bar - only show when expanded */}
                {active && !collapsed && (
                  <div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' />
                )}

                <div className='relative w-5 h-5 flex-shrink-0'>
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={20}
                    height={20}
                    className={cn(
                      active ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'
                    )}
                  />
                </div>

                {!collapsed && (
                  <span className='ml-3 text-sm font-medium whitespace-nowrap'>
                    {item.name}
                  </span>
                )}

                {/* Hover effect overlay */}
                <div
                  className={cn(
                    'absolute inset-0 rounded-[10px]',
                    'bg-gradient-to-r from-transparent via-gray-50/50 to-transparent',
                    'opacity-0 group-hover:opacity-100 transition-opacity',
                    '-z-10'
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Separator */}
        <div className='px-6 py-4'>
          <div className='border-t border-gray-100' />
        </div>

        {/* Bottom Links - Support, Settings, Logout */}
        <div className='px-4 pb-6 space-y-2'>
          {bottomItems.map((item) => {
            const isLogout = item.name === 'Logout';
            const active = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center rounded-[10px] p-3',
                  'transition-all duration-200',
                  'group',
                  isLogout
                    ? 'text-red-600 hover:bg-red-50 hover:text-red-700'
                    : active
                    ? 'bg-[#dddde2] text-gray-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  collapsed ? 'justify-center' : ''
                )}
                title={collapsed ? item.name : ''}
              >
                <div className='relative w-5 h-5 flex-shrink-0'>
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={20}
                    height={20}
                    className={cn(
                      isLogout
                        ? 'opacity-100'
                        : active
                        ? 'opacity-100'
                        : 'opacity-70 group-hover:opacity-100'
                    )}
                  />
                </div>

                {!collapsed && (
                  <span
                    className={cn(
                      'ml-3 text-sm font-medium whitespace-nowrap',
                      isLogout && 'text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div
          className='fixed inset-0 bg-black/30 backdrop-blur-sm z-40 md:hidden'
          onClick={handleMobileToggle}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-screen bg-white shadow-xl z-50',
          'transition-transform duration-300 ease-in-out md:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
          `w-[${EXPANDED_WIDTH}px]`
        )}
        style={{ width: `${EXPANDED_WIDTH}px` }}
      >
        <div className='h-[72px] flex items-center justify-between px-6 border-b border-gray-100'>
          <div className='flex items-center gap-3'>
            <div className='w-10 h-10 flex items-center justify-center'>
              <Image
                src='/Protrack.svg'
                alt='ProTrack Logo'
                width={32}
                height={32}
                className='w-8 h-8'
              />
            </div>
            <span className='text-xl font-normal text-gray-900'>ProTrack</span>
          </div>

          <button
            onClick={handleMobileToggle}
            className='w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors'
            aria-label='Close sidebar'
          >
            <X className='w-4 h-4 text-gray-600' />
          </button>
        </div>

        <nav className='px-4 py-6 space-y-2'>
          {navigationItems.map((item) => {
            const active = isActive(item.href);

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleMobileToggle}
                className={cn(
                  'flex items-center rounded-[10px] p-3',
                  'transition-colors',
                  active
                    ? 'bg-[#dddde2] text-gray-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <div className='relative w-5 h-5'>
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={20}
                    height={20}
                    className={active ? 'opacity-100' : 'opacity-70'}
                  />
                </div>
                <span className='ml-3 text-sm font-medium'>{item.name}</span>

                {active && (
                  <div className='absolute left-0 top-1/2 -translate-y-1/2 w-1 h-10 bg-blue-500 rounded-r-full' />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Separator for mobile */}
        <div className='px-6 py-4'>
          <div className='border-t border-gray-100' />
        </div>

        <div className='px-4 pb-6 space-y-2'>
          {bottomItems.map((item) => {
            const isLogout = item.name === 'Logout';

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleMobileToggle}
                className={cn(
                  'flex items-center rounded-[10px] p-3',
                  'transition-colors',
                  isLogout
                    ? 'text-red-600 hover:bg-red-50 hover:text-red-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <div className='relative w-5 h-5'>
                  <Image
                    src={item.icon}
                    alt={item.name}
                    width={20}
                    height={20}
                    className={isLogout ? 'opacity-100' : 'opacity-70'}
                  />
                </div>
                <span
                  className={cn(
                    'ml-3 text-sm font-medium',
                    isLogout && 'text-red-600'
                  )}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Spacer for desktop sidebar - matches exact width */}
      <div
        className={cn(
          'hidden md:block flex-shrink-0',
          'transition-all duration-300 ease-in-out',
          collapsed ? `w-[${COLLAPSED_WIDTH}px]` : `w-[${EXPANDED_WIDTH}px]`
        )}
        style={{
          width: collapsed ? `${COLLAPSED_WIDTH}px` : `${EXPANDED_WIDTH}px`,
        }}
      />
    </>
  );
}