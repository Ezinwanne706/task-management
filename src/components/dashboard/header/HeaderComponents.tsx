'use client';

import {Search, ChevronDown, ListFilter, Menu, HelpCircle, X} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

export const SearchInput = () => {
    const [isSearchExpanded, setIsSearchExpanded] = useState(false);

    return (
        <>
            {/* Mobile Search Toggle */}
            <button
                suppressHydrationWarning
                onClick={() => setIsSearchExpanded(!isSearchExpanded)}
                className='lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors'
                aria-label='Toggle search'
            >
                <Search className='h-4 w-4 text-gray-400' />
            </button>

            {/* Desktop Search */}
            <div className='hidden lg:block relative w-full max-w-xs xl:max-w-sm'>
                <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
                <input
                    suppressHydrationWarning
                    type='text'
                    placeholder='Search task, deadlines, reports...'
                    className='w-full py-2.5 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50/50 text-gray-700 placeholder:text-gray-400 hover:bg-gray-100/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                />
                <ListFilter className='absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600' />
            </div>

            {/* Mobile Expanded Search */}
            {isSearchExpanded && (
                <div className='lg:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 p-4 z-40 shadow-lg'>
                    <div className='relative'>
                        <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400' />
                        <input
                            suppressHydrationWarning
                            type='text'
                            placeholder='Search task, deadlines, reports...'
                            className='w-full py-3 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                            autoFocus
                        />
                        <button
                            suppressHydrationWarning
                            onClick={() => setIsSearchExpanded(false)}
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
                        >
                            <ListFilter className='h-4 w-4' />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export const ProfileMenu = () => {
    const [shouldGlow, setShouldGlow] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);

    useEffect(() => {
        const handleSkip = () => {
            setShouldGlow(true);
            setShowTooltip(true);
            const timer = setTimeout(() => setShowTooltip(false), 8000);
            return () => clearTimeout(timer);
        };

        window.addEventListener('tutorial-skipped', handleSkip);
        return () => window.removeEventListener('tutorial-skipped', handleSkip);
    }, []);

    // Sync glow state with tooltip visibility
    useEffect(() => {
        if (!showTooltip) {
            setShouldGlow(false);
        }
    }, [showTooltip]);

    const handleStartTutorial = () => {
        setShouldGlow(false);
        setShowTooltip(false);
        window.dispatchEvent(new CustomEvent('play-tutorial', { 
            detail: { id: 'onboarding' } 
        }));
    };

    return (
        <div className='flex items-center space-x-2 md:space-x-4'>
            <div className="relative">
        <HydrationSafeButton 
          onClick={handleStartTutorial}
           title="Watch Video Tutorial"
          className={`p-1.5 rounded-lg transition-all group relative z-50 ${shouldGlow ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 animate-pulse scale-110' : 'hover:bg-blue-50 text-gray-400 hover:text-blue-600'}`}
        >
          <HelpCircle className={`w-5 h-5 md:w-6 md:h-6 ${shouldGlow ? 'fill-blue-400/20' : ''}`} />
        </HydrationSafeButton>

        <AnimatePresence>
          {showTooltip && (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5 }}
              className="fixed md:absolute top-20 md:top-14 inset-x-4 md:inset-x-auto md:-left-2 w-auto max-w-[280px] md:w-64 mx-auto md:mx-0 z-[60] pointer-events-auto"
            >
              <div className="bg-[#0f172a] text-white p-4 rounded-2xl shadow-2xl border border-white/10 relative">
                <div className="hidden md:block absolute -top-1 left-6 w-3 h-3 bg-[#0f172a] rotate-45" />
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <p className="font-bold text-[13px]">Need a tour later?</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setShowTooltip(false); }} className="p-1 -mr-1 hover:bg-white/10 rounded-full">
                    <X size={14} className="text-gray-500 hover:text-white" />
                  </button>
                </div>
                <p className="text-gray-400 text-[11px]">No worries! Click this icon anytime you need to see the video tutorial.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

            <button
                suppressHydrationWarning
                className='p-1.5 rounded-lg hover:bg-gray-100 transition-colors'
                aria-label='Notifications'
            >
                <div className='relative w-6 h-6 md:w-8 md:h-8'>
                    <Image src='/Notification (3).svg' alt='Notifications' fill className='object-contain' />
                </div>
            </button>

            <button
                suppressHydrationWarning
                className='flex items-center space-x-2 md:space-x-3 cursor-pointer group p-1.5 rounded-lg hover:bg-gray-50 transition-colors'
            >
                <div className='relative w-6 h-6 md:w-8 md:h-8'>
                    <Image src='/Avatar (3).svg' alt='User Avatar' fill className='rounded-full object-cover' />
                </div>
                <div className=' md:block text-left'>
                    <p className='text-sm font-semibold text-gray-800 leading-none'>Emmanuel Ojo</p>
                    <p className='text-xs text-gray-500 leading-none mt-0.5 truncate max-w-30'>CEO</p>
                </div>
                <ChevronDown className='hidden md:block w-4 h-4 text-gray-500 group-hover:text-gray-800' />
            </button>
        </div>
    );
};

export const MobileMenuButton = ({ toggleSidebar }: { toggleSidebar: () => void }) => (
    <button
        suppressHydrationWarning
        onClick={toggleSidebar}
        className='lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors'
        aria-label='Toggle sidebar'
    >
        <Menu className='h-5 w-5 text-gray-600' />
    </button>
);