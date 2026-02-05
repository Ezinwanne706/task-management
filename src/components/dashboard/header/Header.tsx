// components/dashboard/header/Header.tsx
'use client';

import {
  ChevronLeft,
  ChevronRight,
  Search,
  ChevronDown,
  AlignCenter,
  Menu,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSidebar } from '@/providers/sidebar-provider';
import { routeConfigs } from '@/lib/routes';
import { useState, useEffect } from 'react';

/* ---------------- Breadcrumbs ---------------- */
// const DynamicBreadcrumbs = ({
//   breadcrumbs,
// }: {
//   breadcrumbs?: { label: string; href?: string }[];
// }) => {
//   if (!breadcrumbs || breadcrumbs.length === 0) {
//     // return (
//     //   <div className='flex items-center space-x-1 md:space-x-2 text-xs md:text-sm'>
//     //     <span className='text-gray-400 truncate max-w-[60px] md:max-w-none'>Home</span>
//     //     <span className='text-gray-300'>/</span>
//     //     <span className='font-medium text-gray-800 truncate max-w-[80px] md:max-w-none'>Dashboard</span>
//     //   </div>
//     // );
//   }

//   return (
//     <div className='flex items-center space-x-1 md:space-x-2 text-xs md:text-sm'>
//       {breadcrumbs.map((crumb, index) => (
//         <div
//           key={index}
//           className='flex items-center space-x-1 md:space-x-2'
//         >
//           {crumb.href ? (
//             <Link
//               href={crumb.href}
//               className='text-gray-400 hover:text-gray-600 transition-colors truncate max-w-[80px] md:max-w-[120px] lg:max-w-none'
//               title={crumb.label}
//             >
//               {crumb.label}
//             </Link>
//           ) : (
//             <span 
//               className='font-medium text-gray-800 truncate max-w-[100px] md:max-w-[150px] lg:max-w-none'
//               title={crumb.label}
//             >
//               {crumb.label}
//             </span>
//           )}
//           {index < breadcrumbs.length - 1 && (
//             <span className='text-gray-300'>/</span>
//           )}
//         </div>
//       ))}
//     </div>
//   );

// 2. Search Input - Responsive version
const SearchInput = () => {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  return (
    <>
      {/* Mobile Search Toggle */}
      <button
        onClick={() => setIsSearchExpanded(!isSearchExpanded)}
        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="Toggle search"
      >
        <Search className="h-4 w-4 text-gray-400" />
      </button>

      {/* Desktop Search */}
      <div className="hidden lg:block relative w-full max-w-xs xl:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search task, deadlines, reports..."
          className="
            w-full
            py-2.5
            pl-10
            pr-10
            text-sm
            border border-gray-200
            rounded-lg
            bg-gray-50/50
            text-gray-700
            placeholder:text-gray-400
            hover:bg-gray-100/50
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
            focus:border-transparent
            transition-colors 
          "
        />
        <AlignCenter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600" />
      </div>

      {/* Mobile Expanded Search */}
      {isSearchExpanded && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 p-4 z-40 shadow-lg">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search task, deadlines, reports..."
              className="
                w-full
                py-3
                pl-10
                pr-10
                text-sm
                border border-gray-200
                rounded-lg
                bg-gray-50
                text-gray-700
                placeholder:text-gray-400
                focus:outline-none
                focus:ring-2
                focus:ring-blue-500
                focus:border-transparent
              "
              autoFocus
            />
            <button
              onClick={() => setIsSearchExpanded(false)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <AlignCenter className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

/* ---------------- Profile ---------------- */
const ProfileMenu = () => (
  <div className='flex items-center space-x-2 md:space-x-4'>
    {/* Notification Bell */}
    <button 
      className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors'
      aria-label="Notifications"
    >
      <div className="relative w-6 h-6 md:w-8 md:h-8">
        <Image
          src='/Notification (3).svg'
          alt='Notifications'
          fill
          className='object-contain'
        />
      </div>
    </button>

    {/* Avatar and Info */}
    <button className='flex items-center space-x-2 md:space-x-3 cursor-pointer group p-1.5 rounded-lg hover:bg-gray-50 transition-colors'>
      <div className='relative w-6 h-6 md:w-8 md:h-8'>
        <Image
          src='/Avatar (3).svg'
          alt='User Avatar'
          fill
          className='rounded-full object-cover'
        />
      </div>

      <div className='hidden md:block text-left'>
        <p className='text-sm font-semibold text-gray-800 leading-none'>
          Emmanuel Ojo
        </p>
        <p className='text-xs text-gray-500 leading-none mt-0.5 truncate max-w-30'>
          CEO
        </p>
      </div>

      <ChevronDown className='hidden md:block w-4 h-4 text-gray-500 group-hover:text-gray-800' />
    </button>
  </div>
);

/* ---------------- Mobile Menu Button ---------------- */
const MobileMenuButton = ({ toggleSidebar }: { toggleSidebar: () => void }) => (
  <button
    onClick={toggleSidebar}
    className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
    aria-label="Toggle sidebar"
  >
    <Menu className="h-5 w-5 text-gray-600" />
  </button>
);

/* ---------------- Header ---------------- */
export default function Header() {
  const pathname = usePathname();
  const { collapsed, toggleSidebar } = useSidebar();
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024); // lg breakpoint
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get route configuration for current path
  const routeConfig = routeConfigs[pathname] || {
    title: 'Dashboard',
    showSearch: true,
    // breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Dashboard' }],
  };

  // Responsive width calculations
  const getSidebarWidth = () => {
    if (isMobile) return 0; // On mobile, sidebar is overlay
    return collapsed ? 88 : 272;
  };

  return (
    <>
      <header
        className='bg-white fixed top-0 z-30 w-full lg:w-[calc(100%-var(--sidebar-width))] lg:left-(--sidebar-width) border-b border-gray-200'
        style={{
          '--sidebar-width': `${getSidebarWidth()}px`,
        } as React.CSSProperties}
      >
        <div className='flex items-center justify-between h-16 lg:h-18 px-4 md:px-6 lg:px-8'>
          {/* Left: Mobile Menu + Navigation + Breadcrumbs */}
          <div className='flex items-center gap-3 md:gap-6 flex-1 min-w-0'>
            {/* Mobile Menu Button */}
            <MobileMenuButton toggleSidebar={toggleSidebar} />

            {/* Navigation Arrows - Hidden on mobile, visible on tablet+ */}
            {/* <div className='hidden md:flex items-center gap-1'>
              <button
                onClick={() => window.history.back()}
                className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors'
                aria-label="Go back"
              >
                <ChevronLeft className='w-5 h-5 text-gray-500' />
              </button>
              <button
                onClick={() => window.history.forward()}
                className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors'
                aria-label="Go forward"
              >
                <ChevronRight className='w-5 h-5 text-gray-500' />
              </button>
            </div> */}

            {/* Dynamic Breadcrumbs */}
            {/* <div className="flex-1 min-w-0">
              <DynamicBreadcrumbs breadcrumbs={routeConfig.breadcrumbs} />
            </div> */}
          </div>

          {/* Center: Search Input - FLEXIBLE POSITION */}
          {routeConfig.showSearch && (
            <div className='hidden lg:flex items-center flex-1 max-w-md mx-8'>
              <SearchInput />
            </div>
          )}

          {/* Right: Search Toggle (mobile/tablet) + Profile Menu */}
          <div className='flex items-center gap-2 md:gap-4 flex-shrink-0'>
            {/* Mobile/Tablet Search Toggle - Only show if search is enabled */}
            {routeConfig.showSearch && (
              <div className="lg:hidden">
                <SearchInput />
              </div>
            )}
            
            <ProfileMenu />
          </div>
        </div>
      </header>

      {/* Spacer to prevent content from going under fixed header */}
      <div className="h-16 lg:h-[72px]" />
    </>
  );
}