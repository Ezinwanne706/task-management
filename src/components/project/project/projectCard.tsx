'use client';

import { Calendar, Bell, Flag, ClipboardList } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Project } from '@/context/ProjectContext';
import { ApprovalStatusBadge } from '@/components/common/StatusBadge'; 

interface ProjectCardProps {
    project: Project;
    userDirectory?: Record<string, string>; // Receives cross-referenced name mappings
}

const ProjectCard = ({ project, userDirectory = {} }: ProjectCardProps) => {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => { setIsClient(true); }, []);
    if (!project) return null;
    
    const { title, projectPriority, progress, slug, members = [], tasks, deadline, description, approvalStatus } = project;
    
    const normalizedPriority = projectPriority 
        ? (projectPriority.charAt(0).toUpperCase() + projectPriority.slice(1).toLowerCase()) 
        : 'Low';

    // ✅ Map approval status to StatusBadge types
    const getApprovalStatusStyles= (status: string): 'PENDING' | 'APPROVED' | 'DECLINED' => {
        const normalized = status?.toUpperCase() || 'PENDING';
        switch (normalized) {
            case 'APPROVED':
                return 'APPROVED';
            case 'PENDING':
                return 'PENDING';
            case 'DECLINED':
                return 'DECLINED';
            default:
                return 'PENDING';
        }
    };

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

    // Cross-references your system users list to extract genuine names & initials
    const getUserDisplayDetails = (memberObj: any) => {
        if (!memberObj) return { name: "Team Member", initials: "TM" };
        
        const userId = memberObj.userId || memberObj.id;
        const matchedName = userDirectory[userId];

        if (matchedName) {
            const parts = matchedName.split(' ');
            const initials = parts.length >= 2 
                ? (parts[0][0] + parts[1][0]).toUpperCase() 
                : matchedName[0].toUpperCase();
            return { name: matchedName, initials };
        }

        // Fallback layout if name isn't found in master directory
        return { name: "Team Member", initials: "TM" };
    };

    return (
        <div 
            className={`bg-white border border-gray-100 rounded-2xl p-5 shadow-sm w-full flex flex-col h-full transition-all duration-300 hover:shadow-md cursor-pointer`}
            onClick={() => router.push(`/dashboard/projects/${slug}`)}
        >
            {/* HEADER CONTAINER */}
            <div className='flex flex-col gap-3 mb-3'>
                <div className='flex justify-between items-center w-full gap-2'>
                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize shrink-0 ${getPriorityStyles(normalizedPriority)}`}>
                        <Flag size={10} fill='currentColor' />
                        {normalizedPriority} 
                    </span>

                    {/* ✅ Use StatusBadge for approval status */}
                    <div className='shrink-0'>
                        <ApprovalStatusBadge status={getApprovalStatusStyles(approvalStatus)} />
                    </div>
                </div>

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
                {description || "No description provided."}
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

            {/* FOOTER: Members List & Date */}
            <div className='flex justify-between items-center pt-3 border-t border-gray-100 mt-auto'>
                <div className='flex -space-x-2'>
                    {members.slice(0, 3).map((member, i) => {
                        const { name, initials } = getUserDisplayDetails(member);
                        return (
                            <div 
                                key={member?.id || i} 
                                title={name}
                                className='w-7 h-7 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[9px] font-bold text-blue-600 shadow-sm'
                            >
                                {initials}
                            </div>
                        );
                    })}
                    {members.length > 3 && (
                        <div className='w-7 h-7 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-[9px] font-bold text-gray-600'>
                            +{members.length - 3}
                        </div>
                    )}
                </div>
                
                <div className='flex items-center gap-1.5 text-[11px] font-bold text-gray-400'>
                    <Calendar size={13} />
                    {deadline && !isNaN(Date.parse(deadline)) ? new Date(deadline).toLocaleDateString('en-GB', { 
                        day: '2-digit', month: '2-digit', year: '2-digit' 
                    }) : 'N/A'}
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;