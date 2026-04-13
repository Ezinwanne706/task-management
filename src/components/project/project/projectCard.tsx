'use client';

import {
    MoreHorizontal,
    Calendar,
    Bell,
    Flag,
    ClipboardList,
} from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface ProjectCardProps {
    title: string;
    priority: 'High' | 'Mid' | 'Low' | string; // Flexible for backend strings
    progress: number;
    tasks: string;
    notifications: number;
    dueDate: string;
    slug?: string;
    teamLeads?: string[]; // Dynamic leads from API
}

const ProjectCard = ({
    title,
    priority,
    progress,
    tasks,
    notifications,
    dueDate,
    slug,
    teamLeads = [],
}: ProjectCardProps) => {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Helper to normalize priority strings (e.g., 'high' -> 'High')
    const normalizedPriority = priority.charAt(0).toUpperCase() + priority.slice(1).toLowerCase();

    const getPriorityStyles = (p: string) => {
        switch (p) {
            case 'High':
                return 'bg-red-50 text-red-600 border-red-100';
            case 'Mid':
                return 'bg-orange-50 text-orange-500 border-orange-100';
            default:
                return 'bg-green-50 text-green-600 border-green-100';
        }
    };

    const getProgressStyles = (p: number) => {
        if (p >= 90)
            return {
                bar: '#22C55E',
                stripe: 'rgba(255,255,255,0.3)',
                text: 'text-green-600',
            };
        if (p >= 30)
            return {
                bar: '#F59E0B',
                stripe: 'rgba(255,255,255,0.3)',
                text: 'text-orange-500',
            };
        return {
            bar: '#EF4444',
            stripe: 'rgba(255,255,255,0.3)',
            text: 'text-red-600',
        };
    };

    const { bar, stripe, text } = getProgressStyles(progress);

    // Generate slug for routing if one isn't provided
    const projectSlug =
        slug ||
        title
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w-]/g, '');

    return (
        <>
            <style jsx global>{`
                @keyframes progress-stripe {
                    from { background-position: 1rem 0; }
                    to { background-position: 0 0; }
                }
                .animate-progress-stripe {
                    animation: progress-stripe 1s linear infinite;
                }
            `}</style>

            <div 
                id='detailed-project'
                className='bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer w-full flex flex-col group h-full'
                onClick={() => router.push(`/dashboard/projects/${projectSlug}`)}
            >
                {/* Header: Priority & More */}
                <div className='flex justify-between items-start mb-4'>
                    <span
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border capitalize ${getPriorityStyles(normalizedPriority)}`}
                    >
                        <Flag size={12} fill='currentColor' />
                        {normalizedPriority}
                    </span>
                    <button
                        className='text-gray-300 hover:text-gray-500 transition-colors'
                        onClick={(e) => e.stopPropagation()} 
                    >
                        <MoreHorizontal size={20} />
                    </button>
                </div>

                {/* Title Section */}
                <div className='flex items-center gap-2 mb-6'>
                    <div className='bg-[#FFF9E5] p-2 rounded-lg shrink-0'>
                        <Image
                            src='/folder.svg'
                            alt='Folder'
                            width={20}
                            height={20}
                        />
                    </div>
                    <h3 className='font-semibold text-gray-900 text-sm truncate' title={title}>
                        {title}
                    </h3>
                </div>

                {/* Task Stats */}
                <div className='flex justify-between items-center mb-3'>
                    <div className='flex items-center gap-1.5 text-gray-400'>
                        <ClipboardList size={14} />
                        <span className='text-[12px] font-medium'>{tasks}</span>
                    </div>
                    <div className='flex items-center gap-1.5 text-gray-400'>
                        <div className='relative'>
                            <Bell size={14} />
                            {notifications > 0 && (
                                <div className='absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-white' />
                            )}
                        </div>
                        <span className='text-[12px] font-medium'>{notifications}</span>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className='flex items-center gap-3 mb-6'>
                    <div className='flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden relative'>
                        <div
                            className='h-full rounded-full animate-progress-stripe transition-all duration-1000'
                            style={{
                                width: `${isClient ? progress : 0}%`,
                                backgroundColor: bar,
                                backgroundImage: `linear-gradient(45deg, ${stripe} 25%, transparent 25%, transparent 50%, ${stripe} 50%, ${stripe} 75%, transparent 75%, transparent)`,
                                backgroundSize: '1rem 1rem',
                            }}
                        />
                    </div>
                    <span className={`text-[12px] font-bold min-w-[30px] text-right ${text}`}>
                        {progress}%
                    </span>
                </div>

                {/* Footer: Dynamic Avatars & Date */}
                <div className='flex justify-between items-center pt-3 border-t border-gray-100 mt-auto'>
                    <div className='flex -space-x-2'>
                        {teamLeads.length > 0 ? (
                            <>
                                {teamLeads.slice(0, 3).map((leadId, i) => (
                                    <div
                                        key={`${leadId}-${i}`}
                                        className='w-7 h-7 rounded-full border-2 border-white bg-indigo-100 flex items-center justify-center text-[10px] font-bold text-indigo-600 uppercase overflow-hidden'
                                    >
                                        <img 
                                            src={`https://ui-avatars.com/api/?name=Lead&background=random&color=fff`} 
                                            alt="avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                                {teamLeads.length > 3 && (
                                    <div className='w-7 h-7 rounded-full border-2 border-white bg-blue-50 flex items-center justify-center text-[10px] font-bold text-blue-600'>
                                        +{teamLeads.length - 3}
                                    </div>
                                )}
                            </>
                        ) : (
                            <span className="text-[10px] text-gray-400 italic">No leads</span>
                        )}
                    </div>
                    <div
                        className={`flex items-center gap-1.5 text-[11px] font-bold ${dueDate.toLowerCase().includes('tomorrow') ? 'text-red-500' : 'text-gray-400'}`}
                    >
                        <Calendar size={13} />
                        {dueDate}
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProjectCard;