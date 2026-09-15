'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { motion, Variants } from 'framer-motion';
import { Loader2, ArrowRight } from 'lucide-react';
import Card from './Card';
import ViewAllButton from '@/components/dashboard/ViewAllButton';
import TasksModal, { TaskOverviewCategory } from '@/components/dashboard/TaskModal';
// import Calendar from '../ui/Calendar';

// Import the centralized hook
import { useDashboardData } from './Dashboard';

interface MetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    showViewAll?: boolean;
    viewAllLink?: string;
    onViewAll?: () => void;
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
    onViewAll,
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
                    {showViewAll && (
                        onViewAll ? (
                            <button
                                type="button"
                                onClick={onViewAll}
                                className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold w-fit hover:gap-1.5 transition-all"
                                style={{ color: hexColor }}
                            >
                                View all
                                <ArrowRight size={12} />
                            </button>
                        ) : (
                            <ViewAllButton href={viewAllLink} customColor={hexColor} />
                        )
                    )}
                </div>
            </div>
        </motion.div>
    );
}

export default function OverviewSection() {
    const { users, tasks, projects, isLoading } = useDashboardData();
    const [activeCategory, setActiveCategory] = useState<TaskOverviewCategory | null>(null);

    const metrics = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        
        // 1. FILTER: Only tasks with taskType 'PROJECT'
        const projectTasks = tasks.filter((t: any) => 
            (t.taskType || "").toUpperCase() === 'PROJECT'
        );

        const todayTasks = projectTasks.filter((t: any) => {
            const deadline = t.dueDate || t.endDate || t.deadline;
            const status = (t.taskStatus || t.status || "").toUpperCase();
            return deadline?.startsWith(todayStr) && status !== 'COMPLETED' && status !== 'DONE';
        });

        const inProgressTasks = projectTasks.filter((t: any) => 
            (t.taskStatus || t.status || "").toUpperCase() === 'IN_PROGRESS'
        );
        
        const doneTasks = projectTasks.filter((t: any) => {
            const status = (t.taskStatus || t.status || "").toUpperCase();
            return status === 'COMPLETED' || status === 'DONE';
        });

        const overdueTasks = projectTasks.filter((t: any) => {
            const deadline = t.dueDate || t.endDate || t.deadline;
            const status = (t.taskStatus || t.status || "").toUpperCase();
            if (status === 'COMPLETED' || status === 'DONE' || !deadline) return false;
            return new Date(deadline).getTime() < Date.now() && !deadline.startsWith(todayStr);
        });

        // 2. Workforce Logic
        const leadsCount = users.filter((u: any) => {
            const type = (u.userType || "").replace(/_/g, '').toUpperCase();
            return type === 'TEAMLEAD';
        }).length;

        const staffOnlyCount = users.filter((u: any) => {
            const type = (u.userType || "").replace(/_/g, '').toUpperCase();
            return type === 'MANAGEMENTSTAFF';
        }).length;

        const internCount = users.filter((u: any) => {
            const type = (u.userType || "").replace(/_/g, '').toUpperCase();
            return type === 'INTERN';
        }).length;

        return {
            dueToday: todayTasks.length,
            overdue: overdueTasks.length,
            inProgress: inProgressTasks.length,
            completedCount: doneTasks.length,
            completionRate: projectTasks.length > 0 ? Math.round((doneTasks.length / projectTasks.length) * 100) : 0,
            teamLeads: leadsCount,
            staffCount: leadsCount + staffOnlyCount,
            internCount: internCount,
            totalWorkforce: users.length,
            activeProjects: projects.length,
            projectCountForToday: new Set(todayTasks.map((t: any) => t.projectId).filter(id => id)).size,
            projectCountForProgress: new Set(inProgressTasks.map((t: any) => t.projectId).filter(id => id)).size
        };
    }, [users, tasks, projects]);

    if (isLoading) {
        return (
            <div className="w-full h-64 flex items-center justify-center bg-white rounded-2xl border border-gray-100">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        /* FIX: Changed outer motion container to enforce full expansion */
        <motion.div initial='hidden' animate='visible' className='w-full'>
            <Card
                /* 
                   WIDESCREEN EXPANSION FIXES:
                   - Changed width from 'w-full max-w-[1350px]' to 'w-full' so it breaks layout boundaries.
                   - Swapped out 'mx-auto' for 'w-full' to ensure proper alignment.
                */
                width='w-full'
                padding='p-4 md:p-6'
                borderRadius='rounded-[16px]'
                className='bg-white border border-[#EAECF0] shadow-sm flex flex-col gap-6 w-full'
            >
                <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full'>
                    <h2 className='text-lg md:text-[20px] font-bold text-[#101828]'>Overview</h2>
                    {/* <Calendar variant='button' label='This week' /> */}
                </div>

                {/* FIX: Aligned layout grids with synchronized gap mechanics (gap-4 md:gap-5 xl:gap-8 2xl:gap-10) */}
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 xl:gap-8 2xl:gap-10 w-full'>
                    <MetricCard
                        title='Tasks Due Today'
                        value={metrics.dueToday.toString().padStart(2, '0')}
                        subtitle={`Across ${metrics.projectCountForToday} ongoing Projects`}
                        iconSrc='/Clock-Circle.svg'
                        borderColor='border-[#F8C117]'
                        showViewAll
                        onViewAll={() => setActiveCategory('dueToday')}
                        index={0}
                    />
                    <MetricCard
                        title='Overdue Tasks'
                        value={metrics.overdue.toString().padStart(2, '0')}
                        subtitle='Immediate attention needed'
                        iconSrc='/Danger Triangle.svg'
                        borderColor='border-[#DC2626]'
                        showViewAll
                        onViewAll={() => setActiveCategory('overdue')}
                        index={1}
                    />
                    <MetricCard
                        title='Tasks In Progress'
                        value={metrics.inProgress.toString().padStart(2, '0')}
                        subtitle={`Across ${metrics.projectCountForProgress} ongoing Projects`}
                        iconSrc='/Calendar13.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        onViewAll={() => setActiveCategory('inProgress')}
                        index={2}
                    />
                    <MetricCard
                        title='Tasks Completion'
                        value={`${metrics.completionRate}%`}
                        subtitle='This month across teams'
                        iconSrc='/Calendar Mark-3.svg'
                        borderColor='border-[#22C556]'
                        index={3}
                        footerContent={
                            <p className="text-[11px] sm:text-[12px] font-bold text-[#22C556]">
                                <span className="mr-1">{metrics.completedCount}</span> tasks completed
                            </p>
                        }
                    />
                </div>

                {/* FIX: Synchronized gap layouts across secondary overview panels */}
                <div className='grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 xl:gap-8 2xl:gap-10 w-full'>
                    <MetricCard
                        title='Team Leads'
                        value={metrics.teamLeads.toString().padStart(2, '0')}
                        subtitle='Across all departments'
                        iconSrc='/Calendar13.svg'
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        viewAllLink='/dashboard/teamleads'
                        index={4}
                    />
                    <MetricCard
                        title='Total Workforce'
                        value={metrics.totalWorkforce.toString().padStart(2, '0')}
                        subtitle={`${metrics.staffCount} Staff, ${metrics.internCount} Interns`}
                        iconSrc='/Members.svg' 
                        borderColor='border-[#1D58D8]'
                        showViewAll
                        viewAllLink='/dashboard/teamleads'
                        index={5}
                    />
                    <MetricCard
                        title='All Projects'
                        value={metrics.activeProjects.toString().padStart(2, '0')}
                        subtitle='Cross departmental'
                        iconSrc='/Calendar Mark-3.svg'
                        borderColor='border-[#22C556]'
                        showViewAll
                        viewAllLink='/dashboard/project'
                        index={6}
                    />
                </div>
            </Card>

            <TasksModal
                isOpen={!!activeCategory}
                onClose={() => setActiveCategory(null)}
                category={activeCategory}
            />
        </motion.div>
    );
}
// 'use client';

// import React, { useMemo } from 'react';
// import Image from 'next/image';
// import { motion, Variants } from 'framer-motion';
// import { Loader2 } from 'lucide-react';
// import Card from './Card';
// import ViewAllButton from './ViewAllButton';
// // import Calendar from '../ui/Calendar';

// // Import the centralized hook
// import { useDashboardData } from './Dashboard';

// interface MetricCardProps {
//     title: string;
//     value: string | number;
//     subtitle?: string;
//     showViewAll?: boolean;
//     viewAllLink?: string;
//     borderColor?: string;
//     iconSrc: string;
//     index?: number;
//     footerContent?: React.ReactNode;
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
//     footerContent,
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
//                 <div className="flex flex-col gap-1">
//                     {footerContent && footerContent}
//                     {showViewAll && <ViewAllButton href={viewAllLink} customColor={hexColor} />}
//                 </div>
//             </div>
//         </motion.div>
//     );
// }

// export default function OverviewSection() {
//     const { users, tasks, projects, isLoading } = useDashboardData();

//     const metrics = useMemo(() => {
//         const todayStr = new Date().toISOString().split('T')[0];
        
//         // 1. FILTER: Only tasks with taskType 'PROJECT'
//         const projectTasks = tasks.filter((t: any) => 
//             (t.taskType || "").toUpperCase() === 'PROJECT'
//         );

//         const todayTasks = projectTasks.filter((t: any) => {
//             const deadline = t.dueDate || t.endDate || t.deadline;
//             const status = (t.taskStatus || t.status || "").toUpperCase();
//             return deadline?.startsWith(todayStr) && status !== 'COMPLETED' && status !== 'DONE';
//         });

//         const inProgressTasks = projectTasks.filter((t: any) => 
//             (t.taskStatus || t.status || "").toUpperCase() === 'IN_PROGRESS'
//         );
        
//         const doneTasks = projectTasks.filter((t: any) => {
//             const status = (t.taskStatus || t.status || "").toUpperCase();
//             return status === 'COMPLETED' || status === 'DONE';
//         });

//         const overdueTasks = projectTasks.filter((t: any) => {
//             const deadline = t.dueDate || t.endDate || t.deadline;
//             const status = (t.taskStatus || t.status || "").toUpperCase();
//             if (status === 'COMPLETED' || status === 'DONE' || !deadline) return false;
//             return new Date(deadline).getTime() < Date.now() && !deadline.startsWith(todayStr);
//         });

//         // 2. Workforce Logic
//         const leadsCount = users.filter((u: any) => {
//             const type = (u.userType || "").replace(/_/g, '').toUpperCase();
//             return type === 'TEAMLEAD';
//         }).length;

//         const staffOnlyCount = users.filter((u: any) => {
//             const type = (u.userType || "").replace(/_/g, '').toUpperCase();
//             return type === 'MANAGEMENTSTAFF';
//         }).length;

//         const internCount = users.filter((u: any) => {
//             const type = (u.userType || "").replace(/_/g, '').toUpperCase();
//             return type === 'INTERN';
//         }).length;

//         return {
//             dueToday: todayTasks.length,
//             overdue: overdueTasks.length,
//             inProgress: inProgressTasks.length,
//             completedCount: doneTasks.length,
//             completionRate: projectTasks.length > 0 ? Math.round((doneTasks.length / projectTasks.length) * 100) : 0,
//             teamLeads: leadsCount,
//             staffCount: leadsCount + staffOnlyCount,
//             internCount: internCount,
//             totalWorkforce: users.length,
//             activeProjects: projects.length,
//             projectCountForToday: new Set(todayTasks.map((t: any) => t.projectId).filter(id => id)).size,
//             projectCountForProgress: new Set(inProgressTasks.map((t: any) => t.projectId).filter(id => id)).size
//         };
//     }, [users, tasks, projects]);

//     if (isLoading) {
//         return (
//             <div className="w-full h-64 flex items-center justify-center bg-white rounded-2xl border border-gray-100">
//                 <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
//             </div>
//         );
//     }

//     return (
//         /* FIX: Changed outer motion container to enforce full expansion */
//         <motion.div initial='hidden' animate='visible' className='w-full'>
//             <Card
//                 /* 
//                    WIDESCREEN EXPANSION FIXES:
//                    - Changed width from 'w-full max-w-[1350px]' to 'w-full' so it breaks layout boundaries.
//                    - Swapped out 'mx-auto' for 'w-full' to ensure proper alignment.
//                 */
//                 width='w-full'
//                 padding='p-4 md:p-6'
//                 borderRadius='rounded-[16px]'
//                 className='bg-white border border-[#EAECF0] shadow-sm flex flex-col gap-6 w-full'
//             >
//                 <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full'>
//                     <h2 className='text-lg md:text-[20px] font-bold text-[#101828]'>Overview</h2>
//                     {/* <Calendar variant='button' label='This week' /> */}
//                 </div>

//                 {/* FIX: Aligned layout grids with synchronized gap mechanics (gap-4 md:gap-5 xl:gap-8 2xl:gap-10) */}
//                 <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 xl:gap-8 2xl:gap-10 w-full'>
//                     <MetricCard
//                         title='Tasks Due Today'
//                         value={metrics.dueToday.toString().padStart(2, '0')}
//                         subtitle={`Across ${metrics.projectCountForToday} ongoing Projects`}
//                         iconSrc='/Clock-Circle.svg'
//                         borderColor='border-[#F8C117]'
//                         showViewAll
//                         viewAllLink='/dashboard/project'
//                         index={0}
//                     />
//                     <MetricCard
//                         title='Overdue Tasks'
//                         value={metrics.overdue.toString().padStart(2, '0')}
//                         subtitle='Immediate attention needed'
//                         iconSrc='/Danger Triangle.svg'
//                         borderColor='border-[#DC2626]'
//                         showViewAll
//                         viewAllLink='/dashboard/teamleads'
//                         index={1}
//                     />
//                     <MetricCard
//                         title='Tasks In Progress'
//                         value={metrics.inProgress.toString().padStart(2, '0')}
//                         subtitle={`Across ${metrics.projectCountForProgress} ongoing Projects`}
//                         iconSrc='/Calendar13.svg'
//                         borderColor='border-[#1D58D8]'
//                         showViewAll
//                         viewAllLink='/dashboard/project'
//                         index={2}
//                     />
//                     <MetricCard
//                         title='Tasks Completion'
//                         value={`${metrics.completionRate}%`}
//                         subtitle='This month across teams'
//                         iconSrc='/Calendar Mark-3.svg'
//                         borderColor='border-[#22C556]'
//                         index={3}
//                         footerContent={
//                             <p className="text-[11px] sm:text-[12px] font-bold text-[#22C556]">
//                                 <span className="mr-1">{metrics.completedCount}</span> tasks completed
//                             </p>
//                         }
//                     />
//                 </div>

//                 {/* FIX: Synchronized gap layouts across secondary overview panels */}
//                 <div className='grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 xl:gap-8 2xl:gap-10 w-full'>
//                     <MetricCard
//                         title='Team Leads'
//                         value={metrics.teamLeads.toString().padStart(2, '0')}
//                         subtitle='Across all departments'
//                         iconSrc='/Calendar13.svg'
//                         borderColor='border-[#1D58D8]'
//                         showViewAll
//                         viewAllLink='/dashboard/teamleads'
//                         index={4}
//                     />
//                     <MetricCard
//                         title='Total Workforce'
//                         value={metrics.totalWorkforce.toString().padStart(2, '0')}
//                         subtitle={`${metrics.staffCount} Staff, ${metrics.internCount} Interns`}
//                         iconSrc='/Members.svg' 
//                         borderColor='border-[#1D58D8]'
//                         showViewAll
//                         viewAllLink='/dashboard/teamleads'
//                         index={5}
//                     />
//                     <MetricCard
//                         title='All Projects'
//                         value={metrics.activeProjects.toString().padStart(2, '0')}
//                         subtitle='Cross departmental'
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