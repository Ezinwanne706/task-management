/* eslint-disable react-hooks/static-components */
/* eslint-disable react-hooks/preserve-manual-memoization */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Search, ChevronDown, ListFilter, Menu, HelpCircle, X, PlayCircle, Footprints, Loader2, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import { useNextStep } from 'nextstepjs';
import { useUser } from '@/context/UserContext';
import { getRolesAction } from '@/actions/roles/getAllRoles';
import { getTasksAction } from '@/actions/tasks/getAllTask';
  import Link from 'next/link'; 

export const SearchInput = () => {
  const { realUser } = useUser();
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim() || !realUser?.userId) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const res = await getTasksAction({
        search: query,
        assigneeId: realUser.userId, 
        pageSize: 5
      });

      if (res.success) {
        setResults(res.data);
      }
    } catch (error) {
      console.error("Search Error:", error);
    } finally {
      setIsSearching(false);
    }
  }, [realUser?.userId]);

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm, handleSearch]);

const ResultsDropdown = () => (
  <AnimatePresence>
    {searchTerm.length > 0 && (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 5 }}
        className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 overflow-hidden"
      >
        {isSearching ? (
          <div className="p-4 flex justify-center">
            <Loader2 className="animate-spin text-blue-600" size={18} />
          </div>
        ) : results.length > 0 ? (
          <div className="flex flex-col">
            <div className="py-1 max-h-[300px] overflow-y-auto">
              {results.map((task) => (
                <div
                  key={task.id}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 group transition-colors"
                >
                  <p className="text-sm font-bold text-gray-900 truncate group-hover:text-blue-600">
                    {task.title}
                  </p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">
                    {task.taskStatus?.replace(/_/g, ' ')}
                  </p>
                </div>
              ))}
            </div>

            {/* View All Button */}
            <Link 
              href="/dashboard/my-tasks"
              className="flex items-center justify-center gap-2 py-3 bg-gray-50 hover:bg-black hover:text-white text-gray-900 text-[11px] font-black uppercase tracking-wider transition-all border-t border-gray-100"
            >
              View All Tasks
              <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="p-4 text-center text-xs text-gray-400 font-medium">
            No tasks found
          </div>
        )}
      </motion.div>
    )}
  </AnimatePresence>
);
  return (
    <>
      <button
        suppressHydrationWarning
        onClick={() => setIsSearchExpanded(!isSearchExpanded)}
        className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="Toggle search"
      >
        <Search className="h-4 w-4 text-gray-400" />
      </button>

      <div className="hidden lg:block relative w-full max-w-xs xl:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          suppressHydrationWarning
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search task, deadlines, reports..."
          className="w-full py-2.5 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50/50 text-gray-700 placeholder:text-gray-400 hover:bg-gray-100/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
        />
        <ListFilter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600" />
        <ResultsDropdown />
      </div>

      {isSearchExpanded && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 p-4 z-40 shadow-lg">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              suppressHydrationWarning
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search task, deadlines, reports..."
              className="w-full py-3 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
            <button
              suppressHydrationWarning
              onClick={() => setIsSearchExpanded(false)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mt-2 relative">
              <ResultsDropdown />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ======================
// ProfileMenu Component
// ======================
export const ProfileMenu = () => {
  const [showMenu, setShowMenu] = useState(false);
  const [roleName, setRoleName] = useState<string>(""); 

  const pathname = usePathname();
  const { startNextStep } = useNextStep();
  const { realUser, logout } = useUser();        
  const menuRef = useRef<HTMLDivElement>(null);

  const tourMap: Record<string, string> = {
    '/dashboard': 'dashboardtour',
    '/dashboard/teamleads': 'teamleadstour',
    '/dashboard/project': 'projecttour',
    '/dashboard/my-tasks': 'taskstour',
    '/dashboard/reports': 'reportstour',
    'default': 'maintour',
  };

  const currentPageName = pathname === '/' 
    ? 'Home' 
    : pathname.split('/').pop()?.replace(/-/g, ' ') || 'this page';

  useEffect(() => {
    const fetchRoleName = async () => {
      if (realUser?.roleId) {
        try {
          const res = await getRolesAction({ pageSize: 100 });
          const rolesArray = res.data?.roles || res.data || [];
          const matchedRole = rolesArray.find((r: any) => r.id === realUser.roleId);
          
          if (matchedRole) {
            setRoleName(matchedRole.name.replace(/_/g, ' '));
          } else {
            setRoleName(realUser.roleId.replace(/_/g, ' '));
          }
        } catch (error) {
          setRoleName(realUser.roleId.replace(/_/g, ' '));
        }
      }
    };
    fetchRoleName();
  }, [realUser?.roleId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStartTutorial = () => {
    setShowMenu(false);
    window.dispatchEvent(new CustomEvent('play-tutorial', { detail: { id: 'onboarding' } }));
  };

  const handleTourClick = () => {
    setShowMenu(false);
    const tourToStart = tourMap[pathname] || tourMap['default'];
    startNextStep(tourToStart);
  };

  return (
    <div className="flex items-center space-x-2 md:space-x-4">
      <div className="relative" ref={menuRef}>
        <HydrationSafeButton 
          onClick={() => setShowMenu(!showMenu)}
          className={`p-1.5 rounded-lg transition-all group relative z-50 ${showMenu ? 'bg-blue-50 text-blue-600' : 'hover:bg-blue-50 text-gray-400 hover:text-blue-600'}`}
          suppressHydrationWarning
        >
          <HelpCircle className="w-5 h-5 md:w-6 md:h-6" />
        </HydrationSafeButton>

        <AnimatePresence>
          {showMenu && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute right-0 top-12 w-60 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-[70] overflow-hidden"
            >
              <button onClick={handleStartTutorial} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 transition-colors group">
                <PlayCircle size={18} className="text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Watch Video</p>
                  <p className="text-[10px] text-gray-500">Full video walkthrough</p>
                </div>
              </button>

              {/* <button onClick={handleTourClick} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 transition-colors border-t border-gray-50 group">
                <Footprints size={18} className="text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Tour: {currentPageName}</p>
                  <p className="text-[10px] text-gray-500">Interactive step-by-step</p>
                </div>
              </button> */}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Notifications */}
      <button 
        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        suppressHydrationWarning
      >
        <div className="relative w-6 h-6 md:w-8 md:h-8">
          <Image src="/Notification (3).svg" alt="Notifications" fill className="object-contain" />
        </div>
      </button>

      {/* Profile - Dynamic with real user */}
      <button 
        className="flex items-center space-x-2 md:space-x-3 cursor-pointer group p-1.5 rounded-lg hover:bg-gray-50 transition-colors"
        suppressHydrationWarning
      >
        <div className="relative w-6 h-6 md:w-8 md:h-8">
          <Image src="/Avatar (3).svg" alt="User Avatar" fill className="rounded-full object-cover" />
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-semibold text-gray-800 leading-none">{realUser?.fullName || " "}</p>
          <p className="text-xs text-gray-500 leading-none mt-1 capitalize truncate max-w-[120px]">{roleName || " "}</p>
        </div>
        <ChevronDown className="hidden md:block w-4 h-4 text-gray-500 group-hover:text-gray-800" />
      </button>
    </div>
  );
};

// ======================
// MobileMenuButton Component
// ======================
export const MobileMenuButton = ({ toggleSidebar }: { toggleSidebar: () => void }) => (
  <button
    suppressHydrationWarning
    onClick={toggleSidebar}
    className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
    aria-label="Toggle sidebar"
  >
    <Menu className="h-5 w-5 text-gray-600" />
  </button>
);