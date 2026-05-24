'use client';

import { Calendar, Bell, Flag, ClipboardList } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Project } from '@/context/ProjectContext'; 

interface ProjectCardProps {
    project: Project;
}

const ProjectCard = ({ project }: ProjectCardProps) => {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => { setIsClient(true); }, []);
    if (!project) return null;
    
    const { title, projectPriority, progress, slug, teamLeads = [], tasks, deadline, description, approvalStatus } = project;
    
    const normalizedPriority = projectPriority 
        ? (projectPriority.charAt(0).toUpperCase() + projectPriority.slice(1).toLowerCase()) 
        : 'Low';

    const normalizedStatus = approvalStatus 
        ? (approvalStatus.charAt(0).toUpperCase() + approvalStatus.slice(1).toLowerCase()) 
        : 'Pending';

    // Check if the card should be interactive
    const isClickable = approvalStatus?.toUpperCase() === 'APPROVED';

    const getPriorityStyles = (p: string) => {
        switch (p.toUpperCase()) { 
            case 'HIGH': 
            case 'DECLINED': 
                return 'bg-red-50 text-red-600 border-red-100';
            case 'MEDIUM': 
            case 'MID': 
            case 'PENDING': 
                return 'bg-orange-50 text-orange-500 border-orange-100';
            case 'LOW':
            case 'APPROVED':
            default: 
                return 'bg-green-50 text-green-600 border-green-100';
        }
    };
    

    const getProgressColor = (val: number) => {
        if (val < 30) return '#EF4444'; 
        if (val < 80) return '#D97706'; 
        return '#16A34A';
    };

    const getInitials = (name: string) => {
        if (!name) return "?";
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name[0].toUpperCase();
    };

    return (
        <div 
            className={`bg-white border border-gray-100 rounded-2xl p-5 shadow-sm w-full flex flex-col h-full transition-all duration-300 ${
                isClickable 
                    ? 'hover:shadow-md cursor-pointer' 
                    : 'cursor-not-allowed opacity-95'
            }`}
            onClick={() => isClickable && router.push(`/dashboard/projects/${slug}`)}
        >
            {/* HEADER CONTAINER */}
            <div className='flex flex-col gap-3 mb-3'>
                
                {/* TOP ROW: Priority Label & Approval Status Badge side-by-side on the same level */}
                <div className='flex justify-between items-center w-full'>
                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize shrink-0 ${getPriorityStyles(normalizedPriority)}`}>
                        <Flag size={10} fill='currentColor' />
                        {normalizedPriority} 
                    </span>

                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize shrink-0 ${getPriorityStyles(normalizedStatus)}`}>
                        {normalizedStatus}
                    </span>
                </div>

                {/* BOTTOM ROW: Project Title */}
                <div className='flex items-center gap-2 overflow-hidden'>
                    <div className='shrink-0'>
                        <Image src='/folder.svg' alt='Folder' width={20} height={20} />
                    </div>
                    <h3 className='font-bold text-gray-900 text-sm truncate' title={title}>
                        {title}
                    </h3>
                </div>
            </div>

            {/* DESCRIPTION */}
            <p className='text-[12px] text-gray-400 line-clamp-2 mb-5 leading-relaxed min-h-[32px]'>
                {description}
            </p>

            {/* TASK STATS */}
            <div className='flex justify-between items-center mb-2.5 text-gray-400'>
                <div className='flex items-center gap-1.5'>
                    <ClipboardList size={14} />
                    <span className='text-[11px] font-medium'>
                        {tasks?.completed || 0}/{tasks?.total || 0} Tasks
                    </span>
                </div>
                <div className='flex items-center gap-1.5'>
                    <div className='relative'>
                        <Bell size={14} />
                        {tasks?.dueSoon > 0 && <div className='absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-white' />}
                    </div>
                    <span className='text-[11px] font-medium'>{tasks?.dueSoon || 0}</span>
                </div>
            </div>

            {/* PROGRESS BAR */}
            <div className='flex items-center gap-2.5 mb-5'>
                <div className='flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden'>
                    <div
                        className='h-full rounded-full transition-all duration-1000'
                        style={{ 
                            width: `${isClient ? progress : 0}%`, 
                            backgroundColor: getProgressColor(progress),
                            backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.3) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0.3) 75%, transparent 75%, transparent)`,
                            backgroundSize: '12px 12px'
                        }}
                    />
                </div>
                <span className='text-[11px] font-bold' style={{ color: getProgressColor(progress) }}>{progress}%</span>
            </div>

            {/* FOOTER: Team Leads & Date */}
            <div className='flex justify-between items-center pt-3 border-t border-gray-100 mt-auto'>
                <div className='flex -space-x-2'>
                    {teamLeads.slice(0, 3).map((name, i) => (
                        <div 
                            key={i} 
                            title={name}
                            className='w-7 h-7 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[9px] font-bold text-blue-600 shadow-sm'
                        >
                            {getInitials(name)}
                        </div>
                    ))}
                    {teamLeads.length > 3 && (
                        <div className='w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[9px] font-bold text-gray-600'>
                            +{teamLeads.length - 3}
                        </div>
                    )}
                </div>
                
                <div className='flex items-center gap-1.5 text-[11px] font-bold text-gray-400'>
                    <Calendar size={13} />
                    {deadline ? new Date(deadline).toLocaleDateString('en-GB', { 
                        day: '2-digit', month: '2-digit', year: '2-digit' 
                    }) : 'N/A'}
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;