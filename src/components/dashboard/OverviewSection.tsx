'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { motion, Variants } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import Card from './Card';
import ViewAllButton from './ViewAllButton';
import Calendar from '../ui/Calendar';
import { useUser } from '@/context/UserContext';

// --- API ACTIONS ---
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getUsersAction } from '@/actions/users/getAllUsers';
import { getProjectsAction } from '@/actions/projects/getProject';

interface MetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    showViewAll?: boolean;
    viewAllLink?: string;
    borderColor?: string;
    iconSrc: string;
    index?: number;
    footerContent?: React.ReactNode;
}

function MetricCard({
    title,
    value,
    subtitle,
    showViewAll = false,
    viewAllLink = '#',
    borderColor = 'border-[#EAECF0]',
    iconSrc,
    index = 0,
    footerContent,
}: MetricCardProps) {
    const colorMatch = borderColor.match(/#([a-fA-F0-9]{6})/);
    const hexColor = colorMatch ? `#${colorMatch[1]}` : '#1D58D8';

    const getBgColor = (border: string) => {
        if (border.includes('#F8C117')) return 'bg-[#FFFBEB]';
        if (border.includes('#DC2626')) return 'bg-[#FEF2F2]';
        if (border.includes('#1D58D8')) return 'bg-[#EFF6FF]';
        if (border.includes('#22C556')) return 'bg-[#F0FDF4]';
        return 'bg-white';
    };

    const cardVariants: Variants = {
        hidden: { opacity: 0, y: 20, scale: 0.95 },
        visible: {
            opacity: 1, y: 0, scale: 1,
            transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1], delay: index * 0.1 },
        },
        hover: {
            y: -4, scale: 1.02,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
            borderColor: hexColor,
            transition: { duration: 0.2, ease: 'easeOut' },
        },
    };

    return (
        <motion.div
            variants={cardVariants}
            initial='hidden' animate='visible' whileHover='hover'
            className={`flex flex-col justify-between p-4 sm:p-5 rounded-xl border-2 ${borderColor} ${getBgColor(borderColor)} h-full cursor-default`}
        >
            <div className='space-y-2'>
                <div className='flex items-center gap-2'>
                    <div className='relative w-5 h-5 shrink-0'>
                        <Image src={iconSrc} alt={title} fill className='object-contain' />
                    </div>
                    <h3 className='text-xs sm:text-sm font-semibold text-[#101828]'>{title}</h3>
                </div>
                {subtitle && <p className='text-[10px] sm:text-xs text-[#667085] font-medium leading-tight'>{subtitle}</p>}
            </div>

            <div className='mt-auto pt-3 sm:pt-4 space-y-1'>
                <div className='text-2xl sm:text-3xl font-bold text-[#101828] tracking-tight'>{value}</div>
                <div className="flex flex-col gap-1">
                    {footerContent && footerContent}
                    {showViewAll && <ViewAllButton href={viewAllLink} customColor={hexColor} />}
                </div>
            </div>
        </motion.div>
    );
}

export default function OverviewSection() {
    const { realUser } = useUser();
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState({
        dueToday: 0,
        overdue: 0,
        inProgress: 0,
        completionRate: 0,
        completedCount: 0,
        teamLeads: 0,
        totalWorkforce: 0,
        activeProjects: 0,
        staffCount: 0,
        internCount: 0,
        projectCountForToday: 0,
        projectCountForProgress: 0
    });

    const fetchData = useCallback(async () => {
        if (!realUser?.organizationId) return;

        setIsLoading(true);
        try {
            const [taskRes, userRes, projectRes] = await Promise.all([
                getTasksAction({ pageSize: 100 } as any),
                getUsersAction({ pageSize: 100 } as any),
                getProjectsAction({ pageSize: 100 } as any)
            ]);

            // Casting to any to prevent 'never' property errors
            const userResult = userRes?.data as any;
            const users: any[] = Array.isArray(userResult) ? userResult : (userResult?.users || []);
            
            const taskResult = taskRes?.data as any;
            const tasks: any[] = Array.isArray(taskResult?.tasks) ? taskResult.tasks : (Array.isArray(taskResult) ? taskResult : []);
            
            const projectResult = projectRes?.data as any;
            const projects: any[] = Array.isArray(projectResult) ? projectResult : (projectResult?.projects || []);

            const orgTasks = tasks.filter((t: any) => 
                t.assignees?.some((a: any) => String(a.organizationId) === String(realUser.organizationId))
            );
            const orgUsers = users.filter((u: any) => String(u.organizationId) === String(realUser.organizationId));
            const orgProjects = projects.filter((p: any) => String(p.organizationId) === String(realUser.organizationId));

            const todayStr = new Date().toISOString().split('T')[0];
            
            const todayTasks = orgTasks.filter((t: any) => {
                const deadline = t.dueDate || t.endDate || t.deadline;
                const status = (t.taskStatus || t.status || "").toUpperCase();
                return deadline?.startsWith(todayStr) && status !== 'COMPLETED' && status !== 'DONE';
            });

            const inProgressTasks = orgTasks.filter((t: any) => (t.taskStatus || t.status || "").toUpperCase() === 'IN_PROGRESS');
            const doneTasks = orgTasks.filter((t: any) => {
                const status = (t.taskStatus || t.status || "").toUpperCase();
                return status === 'COMPLETED' || status === 'DONE';
            });

            // Workforce Logic: Staff = TEAMLEAD + MANAGEMENTSTAFF
            const leadsCount = orgUsers.filter((u: any) => {
                const type = (u.userType || "").replace(/_/g, '').toUpperCase();
                return type === 'TEAMLEAD';
            }).length;

            const staffOnlyCount = orgUsers.filter((u: any) => {
                const type = (u.userType || "").replace(/_/g, '').toUpperCase();
                return type === 'MANAGEMENTSTAFF';
            }).length;

            const internCount = orgUsers.filter((u: any) => {
                const type = (u.userType || "").replace(/_/g, '').toUpperCase();
                return type === 'INTERN';
            }).length;

            setData({
                dueToday: todayTasks.length,
                overdue: orgTasks.filter((t: any) => {
                    const deadline = t.dueDate || t.endDate || t.deadline;
                    const status = (t.taskStatus || t.status || "").toUpperCase();
                    if (status === 'COMPLETED' || status === 'DONE' || !deadline) return false;
                    return new Date(deadline).getTime() < Date.now() && !deadline.startsWith(todayStr);
                }).length,
                inProgress: inProgressTasks.length,
                completedCount: doneTasks.length,
                completionRate: orgTasks.length > 0 ? Math.round((doneTasks.length / orgTasks.length) * 100) : 0,
                teamLeads: leadsCount,
                staffCount: leadsCount + staffOnlyCount, // Consolidated staff count
                internCount: internCount,
                totalWorkforce: orgUsers.length,
                activeProjects: orgProjects.length,
                projectCountForToday: new Set(todayTasks.map((t: any) => t.projectId).filter(id => id)).size,
                projectCountForProgress: new Set(inProgressTasks.map((t: any) => t.projectId).filter(id => id)).size
            });
        } catch (error) {
            console.error("Overview Fetch Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [realUser?.organizationId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (isLoading) {
        return (
            <div className="w-full h-64 flex items-center justify-center bg-white rounded-2xl border border-gray-100">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <motion.div initial='hidden' animate='visible'>
            <Card
                width='w-full max-w-[1350px]'
                padding='p-4 md:p-6'
                borderRadius='rounded-[16px]'
                className='bg-white border border-[#EAECF0] shadow-sm flex flex-col gap-6 mx-auto'
            >
                <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
                    <h2 className='text-lg md:text-[20px] font-bold text-[#101828]'>Overview</h2>
                    <Calendar variant='button' label='This week' />
                </div>

                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5'>
                    <MetricCard
                        title='Tasks Due Today'
                        value={data.dueToday.toString().padStart(2, '0')}
                        subtitle={`Across ${data.projectCountForToday} ongoing Projects`}
                        iconSrc='/Clock-Circle.svg'
                        borderColor='border-[#F8C117]'
                        showViewAll
                        viewAllLink='/dashboard/my-tasks'
                        index={0}
                    />
                    <MetricCard
                        title='Overdue Tasks'
                        value={data.overdue.toString().padStart(2, '0')}
                        subtitle='Immediate attention needed'
                        iconSrc='/Danger Triangle.svg'
                        borderColor='border-[#DC2626]'
                        showViewAll
                        viewAllLink='/dashboard/teamleads'
                        index={1}
                    />
                    <MetricCard
                        title='Tasks In Progress'
                        value={data.inProgress.toString().padStart(2, '0')}
                        subtitle={`Across ${data.projectCountForProgress} ongoing Projects`}
                        iconSrc='/Calendar13.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        viewAllLink='/dashboard/my-tasks'
                        index={2}
                    />
                    <MetricCard
                        title='Tasks Completion'
                        value={`${data.completionRate}%`}
                        subtitle='This month across teams'
                        iconSrc='/Calendar Mark-3.svg'
                        borderColor='border-[#22C556]'
                        index={3}
                        footerContent={
                            <p className="text-[11px] sm:text-[12px] font-bold text-[#22C556]">
                                <span className="mr-1">{data.completedCount}</span> tasks completed
                            </p>
                        }
                    />
                </div>

                <div className='grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'>
                    <MetricCard
                        title='Team Leads'
                        value={data.teamLeads.toString().padStart(2, '0')}
                        subtitle='Across all departments'
                        iconSrc='/Calendar13.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        viewAllLink='/dashboard/teamleads'
                        index={4}
                    />
                    <MetricCard
                        title='Total Workforce'
                        value={data.totalWorkforce.toString().padStart(2, '0')}
                        subtitle={`${data.staffCount} Staff, ${data.internCount} Interns`}
                        iconSrc='/Members.svg' 
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        viewAllLink='/dashboard/teamleads'
                        index={5}
                    />
                    <MetricCard
                        title='Active Projects'
                        value={data.activeProjects.toString().padStart(2, '0')}
                        subtitle='Cross departmental'
                        iconSrc='/Calendar Mark-3.svg'
                        borderColor='border-[#22C556]'
                        showViewAll
                        viewAllLink='/dashboard/project'
                        index={6}
                    />
                </div>
            </Card>
        </motion.div>
    );
}

//ALL USERS IN DB 
// 'use client';

// import React, { useState, useEffect, useCallback } from 'react';
// import Image from 'next/image';
// import { motion, Variants } from 'framer-motion';
// import { Loader2 } from 'lucide-react';
// import Card from './Card';
// import ViewAllButton from './ViewAllButton';
// import Calendar from '../ui/Calendar';

// // --- API ACTIONS ---
// import { getTasksAction } from '@/actions/tasks/getAllTask';
// import { getUsersAction } from '@/actions/users/getAllUsers';
// import { getProjectsAction } from '@/actions/projects/getProject';

// interface MetricCardProps {
//     title: string;
//     value: string | number;
//     subtitle?: string;
//     showViewAll?: boolean;
//     viewAllLink?: string;
//     borderColor?: string;
//     iconSrc: string;
//     index?: number;
// }

// function MetricCard({
//     title,
//     value,
//     subtitle,
//     showViewAll = false,
//     viewAllLink = '#',
//     borderColor = 'border-[#EAECF0]',
//     iconSrc,
//     index = 0,
// }: MetricCardProps) {
//     const colorMatch = borderColor.match(/#([a-fA-F0-9]{6})/);
//     const hexColor = colorMatch ? `#${colorMatch[1]}` : '#1D58D8';

//     const getBgColor = (border: string) => {
//         if (border.includes('#F8C117')) return 'bg-[#FFFBEB]';
//         if (border.includes('#DC2626')) return 'bg-[#FEF2F2]';
//         if (border.includes('#1D58D8')) return 'bg-[#EFF6FF]';
//         if (border.includes('#22C556')) return 'bg-[#F0FDF4]';
//         return 'bg-white';
//     };

//     const cardVariants: Variants = {
//         hidden: { opacity: 0, y: 20, scale: 0.95 },
//         visible: {
//             opacity: 1, y: 0, scale: 1,
//             transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1], delay: index * 0.1 },
//         },
//         hover: {
//             y: -4, scale: 1.02,
//             boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02)',
//             borderColor: hexColor,
//             transition: { duration: 0.2, ease: 'easeOut' },
//         },
//     };

//     return (
//         <motion.div
//             variants={cardVariants}
//             initial='hidden' animate='visible' whileHover='hover'
//             className={`flex flex-col justify-between p-4 sm:p-5 rounded-xl border-2 ${borderColor} ${getBgColor(borderColor)} h-full cursor-default`}
//         >
//             <div className='space-y-2'>
//                 <div className='flex items-center gap-2'>
//                     <div className='relative w-5 h-5 shrink-0'>
//                         <Image src={iconSrc} alt={title} fill className='object-contain' />
//                     </div>
//                     <h3 className='text-xs sm:text-sm font-semibold text-[#101828]'>{title}</h3>
//                 </div>
//                 {subtitle && <p className='text-[10px] sm:text-xs text-[#667085] font-medium leading-tight'>{subtitle}</p>}
//             </div>

//             <div className='mt-auto pt-3 sm:pt-4 space-y-1'>
//                 <div className='text-2xl sm:text-3xl font-bold text-[#101828] tracking-tight'>{value}</div>
//                 <div>
//                     {showViewAll && <ViewAllButton href={viewAllLink} customColor={hexColor} />}
//                 </div>
//             </div>
//         </motion.div>
//     );
// }

// // --- MAIN COMPONENT ---
// export default function OverviewSection() {
//     const [isLoading, setIsLoading] = useState(true);
//     const [data, setData] = useState({
//         dueToday: 0,
//         overdue: 0,
//         inProgress: 0,
//         completionRate: 0,
//         completedCount: 0,
//         teamLeads: 0,
//         totalWorkforce: 0,
//         activeProjects: 0,
//         staffCount: 0,
//         internCount: 0
//     });

//     const fetchData = useCallback(async () => {
//         setIsLoading(true);
//         try {
//             const [taskRes, userRes, projectRes] = await Promise.all([
//                 getTasksAction({ pageSize: 100 }),
//                 getUsersAction({ pageSize: 100 }),
//                 getProjectsAction() // Fixed: calling with no parameters as per API
//             ]);

//             const tasks = Array.isArray(taskRes.data) ? taskRes.data : [];
//             const users = Array.isArray(userRes.data) ? userRes.data : [];
//             const projects = Array.isArray(projectRes.data) ? projectRes.data : [];

//             // Task Metrics
//             const todayStr = new Date().toISOString().split('T')[0];
//             const dueToday = tasks.filter(t => (t.deadline || t.due_date)?.startsWith(todayStr) && t.status !== 'DONE').length;
//             const overdue = tasks.filter(t => {
//                 const d = new Date(t.deadline || t.due_date).getTime();
//                 return d < Date.now() && t.status !== 'DONE' && !((t.deadline || t.due_date)?.startsWith(todayStr));
//             }).length;
//             const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length;
//             const completedCount = tasks.filter(t => t.status === 'DONE' || t.status === 'COMPLETED').length;
//             const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

           
//             const staffCount = users.length; 
//             const internCount = 0; 
//             const leads = users.filter(u => 
//                 (u.roleId || "").toUpperCase() === 'TEAM_LEAD' || 
//                 (u.roleId || "").toUpperCase() === 'LEAD' 
//             ).length;

//             setData({
//                 dueToday, 
//                 overdue, 
//                 inProgress, 
//                 completedCount, 
//                 completionRate,
//                 teamLeads: leads, 
//                 totalWorkforce: users.length, 
//                 staffCount: staffCount,
//                 internCount: internCount, 
//                 activeProjects: projects.length
//             });
//         } catch (error) {
//             console.error("Overview Fetch Error:", error);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         fetchData();
//     }, [fetchData]);

//     if (isLoading) {
//         return (
//             <div className="w-full h-64 flex items-center justify-center bg-white rounded-2xl border border-gray-100">
//                 <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
//             </div>
//         );
//     }

//     return (
//         <motion.div initial='hidden' animate='visible'>
//             <Card
//                 width='w-full max-w-[1350px]'
//                 padding='p-4 md:p-6'
//                 borderRadius='rounded-[16px]'
//                 className='bg-white border border-[#EAECF0] shadow-sm flex flex-col gap-6 mx-auto'
//             >
//                 <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4'>
//                     <h2 className='text-lg md:text-[20px] font-bold text-[#101828]'>Overview</h2>
//                     <Calendar variant='button' label='This week' />
//                 </div>

//                 {/* First Row: Task Specific Routing */}
//                 <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5'>
//                     <MetricCard
//                         title='Tasks Due Today'
//                         value={data.dueToday.toString().padStart(2, '0')}
//                         subtitle='Requires immediate action'
//                         iconSrc='/Clock-Circle.svg'
//                         borderColor='border-[#F8C117]'
//                         showViewAll
//                         viewAllLink='/dashboard/my-tasks'
//                         index={0}
//                     />
//                     <MetricCard
//                         title='Overdue Tasks'
//                         value={data.overdue.toString().padStart(2, '0')}
//                         subtitle='Attention needed'
//                         iconSrc='/Danger Triangle.svg'
//                         borderColor='border-[#DC2626]'
//                         showViewAll
//                         viewAllLink='/dashboard/teamleads'
//                         index={1}
//                     />
//                     <MetricCard
//                         title='Tasks In Progress'
//                         value={data.inProgress.toString()}
//                         subtitle='Active tasks'
//                         iconSrc='/Calendar13.svg'
//                         borderColor='border-[#1D58D8]'
//                         showViewAll
//                         viewAllLink='/dashboard/my-tasks'
//                         index={2}
//                     />
//                     <MetricCard
//                         title='Tasks Completion'
//                         value={`${data.completionRate}%`}
//                         subtitle={`${data.completedCount} tasks done`}
//                         iconSrc='/Calendar Mark-3.svg'
//                         borderColor='border-[#22C556]'
//                         index={3}
//                     />
//                 </div>

//                 {/* Second Row: Management Routing */}
//                 <div className='grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5'>
//                     <MetricCard
//                         title='Team Leads'
//                         value={data.teamLeads.toString()}
//                         subtitle='Department managers'
//                         iconSrc='/Calendar13.svg'
//                         borderColor='border-[#1D58D8]'
//                         showViewAll
//                         viewAllLink='/dashboard/teamleads'
//                         index={4}
//                     />
//                     <MetricCard
//                         title='Total Workforce'
//                         value={data.totalWorkforce.toString()}
//                         subtitle={`${data.staffCount} Staff, ${data.internCount} Interns`}
//                         iconSrc='/Calendar Mark3.svg'
//                         borderColor='border-[#1D58D8]'
//                         showViewAll
//                         viewAllLink='/dashboard/teamleads'
//                         index={5}
//                     />
//                     <MetricCard
//                         title='Active Projects'
//                         value={data.activeProjects.toString()}
//                         subtitle='Ongoing initiatives'
//                         iconSrc='/Calendar Mark-3.svg'
//                         borderColor='border-[#22C556]'
//                         showViewAll
//                         viewAllLink='/dashboard/project'
//                         index={6}
//                     />
//                 </div>
//             </Card>
//         </motion.div>
//     );
// }