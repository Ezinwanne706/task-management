'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import Card from '@/components/dashboard/Card';
import ViewAllButton from '@/components/dashboard/ViewAllButton';
import ViewMoreButton from '@/components/dashboard/ViewMoreButton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// Import the hook from your Dashboard file
import { useDashboardData } from './Dashboard'; 

const TeamLeadCard = ({
    name,
    role,
    dept,
    activeProjects,
    overdueTasks,
    completionRate,
    initials
}: any) => {
    const isOverdue = overdueTasks > 0;
    const [width, setWidth] = React.useState(0);

    // Animate the bar on mount
    React.useEffect(() => {
        const timer = setTimeout(() => setWidth(completionRate), 100);
        return () => clearTimeout(timer);
    }, [completionRate]);
    
    return (
        <div className='py-6 border-b border-gray-100 last:border-0 group'>
            <div className='flex justify-between items-start mb-4'>
                <div className='flex gap-3'>
                    <Avatar className='h-11 w-11 border border-gray-100 shadow-sm shrink-0'>
                        <AvatarFallback className='bg-blue-50 text-blue-600 text-[12px] font-bold uppercase'>
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col'>
                        <h3 className='text-[15px] font-bold text-[#101828] leading-tight'>{name}</h3>
                        <p className='text-[12px] text-[#667085] mt-1 capitalize'>{role}</p>
                    </div>
                </div>
                <span className='px-3 py-1 bg-white border border-[#EAECF0] text-[12px] text-[#667085] rounded-lg shadow-sm font-medium'>
                    {dept}
                </span>
            </div>

            <div className='flex items-center gap-4 text-[13px] text-[#667085] mb-5'>
                <div className='flex items-center gap-2 text-[#22C556] font-medium'>
                    <Image src='/ActivePro.svg' width={14} height={14} alt='' />
                    {activeProjects} active projects
                </div>
                {isOverdue && (
                    <>
                        <span className='text-gray-200'>|</span>
                        <div className='flex items-center gap-2 text-[#DC2626] font-bold'>
                            <Image src='/Danger Triangle.svg' width={14} height={14} alt='' />
                            {overdueTasks} overdue !
                        </div>
                    </>
                )}
            </div>

            <div className='space-y-3'>
                <div className='flex justify-between items-center text-[13px]'>
                    <div className='flex items-center gap-2 text-[#667085]'>
                        <Image src='/Bolt.svg' width={14} height={14} alt='' />
                        <span>Completion Rate</span>
                    </div>
                    <span className={`font-bold ${isOverdue ? 'text-[#DC2626]' : 'text-[#22C556]'}`}>
                        {completionRate}%
                    </span>
                </div>
                <div className='w-full bg-[#F2F4F7] rounded-full h-3 overflow-hidden'>
                    <div
                        className='h-full rounded-full transition-all duration-1000 ease-out'
                        style={{
                            width: `${width}%`,
                            backgroundColor: isOverdue ? '#DC2626' : '#3B82F6',
                            backgroundImage:
                                'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
                            backgroundSize: '25px 25px',
                        }}
                    />
                </div>
            </div>
            <div className='mt-5'>
                <ViewMoreButton href='/dashboard/teamleads' />
            </div>
        </div>
    );
};

export default function TeamLeadsOverview() {
    // 1. Pull centralized data from Dashboard context
    const { users, tasks, departments, roles, projectMembers, isLoading } = useDashboardData();

    // 2. Process data locally using useMemo
    const processedLeads = useMemo(() => {
        if (!users || users.length === 0) return [];

        // Show top 3 members as "leads"
        return users.slice(0, 3).map((user: any) => {
            // A. Calculate Task Metrics
            const userTasks = tasks.filter((t: any) => {
                const isAssigned = t.assignees?.some((a: any) => String(a.userId || a.id) === String(user.id));
                const isCreator = String(t.createdBy) === String(user.id);
                return isAssigned || isCreator;
            });

            const doneTasks = userTasks.filter((t: any) => {
                const status = (t.taskStatus || t.status || "").toUpperCase();
                return status === 'DONE' || status === 'COMPLETED' || t.isCompleted === true;
            });

            const overdueCount = userTasks.filter((t: any) => {
                const status = (t.taskStatus || t.status || "").toUpperCase();
                const isDone = status === 'DONE' || status === 'COMPLETED' || t.isCompleted === true;
                const deadline = t.dueDate || t.endDate || t.deadline;
                if (isDone || !deadline) return false;
                return new Date(deadline).getTime() < Date.now();
            }).length;

            // B. Calculate True Project Memberships
            const membershipCount = projectMembers.filter((m: any) => String(m.userId) === String(user.id)).length;

            // C. Find Dept and Role Names
            const dept = departments.find((d: any) => String(d.id || d.departmentId) === String(user.departmentId));
            const role = roles.find((r: any) => String(r.id) === String(user.roleId));

            return {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                roleName: role ? role.name.replace(/_/g, ' ') : 'Member',
                deptName: dept ? (dept.name || dept.departmentName) : 'General',
                overdueTasks: overdueCount,
                completionRate: userTasks.length > 0 ? Math.round((doneTasks.length / userTasks.length) * 100) : 0,
                activeProjects: membershipCount,
            };
        });
    }, [users, tasks, departments, roles, projectMembers]);

    const getInitials = (fName: string, lName: string) => 
        `${fName?.[0] || ''}${lName?.[0] || ''}`.toUpperCase();

    return (
        <Card padding='p-8' borderRadius='rounded-2xl' className="bg-white border border-[#EAECF0]">
            <div className='flex justify-between items-center mb-10'>
                <div className='flex items-center gap-3'>
                    <div className='p-1.5'>
                        <Image src='/Calendar13.svg' width={24} height={24} alt='' />
                    </div>
                    <h2 className='font-bold text-[20px] text-[#101828]'>Team Overview</h2>
                </div>
                <ViewAllButton href='/dashboard/teamleads' />
            </div>

            <div className='flex flex-col min-h-[200px]'>
                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : processedLeads.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 text-sm font-medium">
                        No team members found.
                    </div>
                ) : (
                    processedLeads.map((member: any) => (
                        <TeamLeadCard
                            key={member.id}
                            name={`${member.firstName} ${member.lastName || ''}`}
                            role={member.roleName}
                            dept={member.deptName}
                            initials={getInitials(member.firstName, member.lastName)}
                            activeProjects={member.activeProjects}
                            overdueTasks={member.overdueTasks}
                            completionRate={member.completionRate}
                        />
                    ))
                )}
            </div>
        </Card>
    );
}

