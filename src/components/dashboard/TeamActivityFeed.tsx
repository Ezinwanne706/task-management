'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import Card from './Card';
import ViewAllButton from './ViewAllButton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useUser } from '@/context/UserContext';

// --- API ACTIONS ---
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getUsersAction } from '@/actions/users/getAllUsers';
import { getProjectsAction } from '@/actions/projects/getProject';

function ActivityItem({ name, action, task, time, initials }: any) {
    return (
        <div className="flex gap-4 py-5 border-b border-gray-50 last:border-0 group flex-1 items-center">
            <Avatar className="h-10 w-10 shrink-0 border border-gray-100 shadow-sm relative overflow-hidden">
                <AvatarFallback className="bg-blue-50 text-[#1D58D8] text-[10px] font-bold uppercase">
                    {initials}
                </AvatarFallback>
            </Avatar>

            <div className="flex-1 space-y-1">
                <p className="text-[14px] leading-relaxed text-[#344054]">
                    <span className="font-bold text-[#101828] group-hover:text-[#1D58D8] transition-colors">
                        {name} 
                    </span> 
                    {' '}{action} <br /> 
                    <span className="font-semibold italic text-[#667085]">“{task}”</span> 
                </p>
                <p className="text-[12px] text-[#98A2B3] font-medium">{time}</p>
            </div>
        </div>
    );
}

export default function TeamActivityFeed() {
    const { realUser } = useUser();
    const [activities, setActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLiveUpdates = useCallback(async () => {
        if (!realUser?.organizationId) return;

        setIsLoading(true);
        try {
            const [taskRes, userRes, projectRes] = await Promise.all([
                getTasksAction({ pageSize: 50 } as any),
                getUsersAction({ pageSize: 100 } as any),
                getProjectsAction({ pageSize: 30 } as any)
            ]);

            const allUsers = Array.isArray(userRes.data) ? userRes.data : [];
            const rawTasks = Array.isArray(taskRes?.data?.tasks) ? taskRes.data.tasks : (Array.isArray(taskRes.data) ? taskRes.data : []);
            const rawProjects = Array.isArray(projectRes?.data) ? projectRes.data : [];

            // 1. MAP TASKS (Look inside assignees for Org ID)
            const taskActivities = rawTasks
                .filter((t: any) => {
                    // Check if task belongs to this org via its assignees list
                    return t.assignees?.some((a: any) => String(a.organizationId) === String(realUser.organizationId));
                })
                .map((task: any) => {
                    // Use the logic that successfully showed names
                    const targetId = task.assigneeIds?.[0] || task.assigneeId || task.assignees?.[0]?.userId;
                    const user = allUsers.find((u: any) => String(u.id || u.userId) === String(targetId));

                    const status = (task.taskStatus || "").toUpperCase();
                    let actionLabel = 'added a new task';
                    if (status === 'COMPLETED' || status === 'DONE') actionLabel = 'completed task';
                    if (status === 'IN_PROGRESS') actionLabel = 'started working on';

                    const fName = user?.firstName;
                    const lName = user?.lastName;
                    
                    return {
                        name: fName ? `${fName} ${lName || ''}`.trim() : 'Team Member',
                        action: actionLabel,
                        task: task.title || 'Untitled Task',
                        time: task.createdAt,
                        initials: fName ? `${fName[0]}${lName?.[0] || ''}`.toUpperCase() : "TM",
                    };
                });

            // 2. MAP PROJECTS (Simply stating they were created)
            const projectActivities = rawProjects
                .filter((p: any) => String(p.organizationId) === String(realUser.organizationId))
                .map((project: any) => ({
                    name: "Project",
                    action: "was created",
                    task: project.projectName || project.title || 'New Project',
                    time: project.createdAt,
                    initials: "PR",
                }));

            // 3. COMBINE, SORT & FORMAT
            const combined = [...taskActivities, ...projectActivities]
                .sort((a, b) => new Date(b.time || 0).getTime() - new Date(a.time || 0).getTime())
                .slice(0, 6)
                .map(item => ({
                    ...item,
                    time: item.time ? formatTimeAgo(new Date(item.time)) : 'Just now'
                }));

            setActivities(combined);
        } catch (error) {
            console.error("Activity Feed Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [realUser?.organizationId]);

    useEffect(() => {
        fetchLiveUpdates();
    }, [fetchLiveUpdates]);

    const formatTimeAgo = (date: Date) => {
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return date.toLocaleDateString();
    };

    return (
        <Card width='w-full' height='h-full' padding='p-6' borderRadius='rounded-2xl' className='bg-white border border-[#EAECF0] shadow-sm flex flex-col'>
            <div className='flex justify-between items-center mb-6 shrink-0'>
                <div className='flex items-center gap-2'>
                    <Image src='/Calendar13.svg' width={24} height={24} alt='' />
                    <h2 className='font-bold text-xl text-[#101828]'>Team Activity Feed</h2>
                </div>
                <ViewAllButton href='/dashboard/teamleads' customColor='#1D58D8' />
            </div>

            <div className='flex-grow flex flex-col justify-between overflow-hidden min-h-[400px]'>
                {isLoading && activities.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
                    </div>
                ) : activities.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                        No recent updates found.
                    </div>
                ) : (
                    activities.map((activity, idx) => (
                        <ActivityItem key={idx} {...activity} />
                    ))
                )}
            </div>
        </Card>
    );
}

//ALL USERS IN DB
// 'use client';

// import React, { useEffect, useState, useCallback } from 'react';
// import Image from 'next/image';
// import { Loader2 } from 'lucide-react';
// import Card from './Card';
// import ViewAllButton from './ViewAllButton';
// import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// // --- API ACTIONS ---
// import { getTasksAction } from '@/actions/tasks/getAllTask';
// import { getUsersAction } from '@/actions/users/getAllUsers';

// function ActivityItem({ name, action, task, time, initials }: any) {
//     return (
//         <div className="flex gap-4 py-5 border-b border-gray-50 last:border-0 group flex-1 items-center">
//             <Avatar className="h-10 w-10 shrink-0 border border-gray-100 shadow-sm relative overflow-hidden">
//                 <AvatarFallback className="bg-blue-50 text-[#1D58D8] text-[10px] font-bold uppercase">
//                     {initials}
//                 </AvatarFallback>
//             </Avatar>

//             <div className="flex-1 space-y-1">
//                 <p className="text-[14px] leading-relaxed text-[#344054]">
//                     <span className="font-bold text-[#101828] group-hover:text-[#1D58D8] transition-colors">
//                         {name} 
//                     </span> 
//                     {' '}{action} <br /> 
//                     <span className="font-semibold italic text-[#667085]">“{task}”</span> 
//                 </p>
//                 <p className="text-[12px] text-[#98A2B3] font-medium">{time}</p>
//             </div>
//         </div>
//     );
// }

// export default function TeamActivityFeed() {
//     const [activities, setActivities] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(true);

//     const fetchLiveUpdates = useCallback(async () => {
//         setIsLoading(true);
//         try {
//             const [taskRes, userRes] = await Promise.all([
//                 getTasksAction({ pageSize: 15 }),
//                 getUsersAction({ pageSize: 100 }) 
//             ]);

//             const rawTasks = Array.isArray(taskRes.data) ? taskRes.data : [];
//             const allUsers = Array.isArray(userRes.data) ? userRes.data : [];

//             // 1. Sort tasks by newest first
//             const tasks = [...rawTasks].sort((a: any, b: any) => {
//                 const dateA = new Date(a.createdAt || 0).getTime();
//                 const dateB = new Date(b.createdAt || 0).getTime();
//                 return dateB - dateA;
//             }).slice(0, 6);

//             const mappedActivities = tasks.map((task: any) => {
//                 // FIX: Check assigneeIds array first, then fallback to assigneeId
//                 // This ensures Chigozim's ID is picked up correctly
//                 const targetId = task.assigneeIds?.[0] || task.assigneeId;

//                 // FIX: Strict user finding to prevent "First User" fallback
//                 const user = allUsers.find((u: any) => {
//                     const uId = String(u.id || u.userId);
//                     return targetId && uId === String(targetId);
//                 });

//                 // Determine Action Text based on Status
//                 const status = (task.taskStatus || "").toUpperCase();
//                 let actionLabel = 'added a new task';
//                 if (status === 'COMPLETED' || status === 'DONE') actionLabel = 'completed task';
//                 if (status === 'IN_PROGRESS') actionLabel = 'started working on';

//                 // Handle Names safely
//                 const fName = user?.firstName;
//                 const lName = user?.lastName;
                
//                 const fullName = fName ? `${fName} ${lName || ''}`.trim() : 'Team Member';
//                 const initials = fName ? `${fName[0]}${lName?.[0] || ''}` : "TM";

//                 return {
//                     name: fullName,
//                     action: actionLabel,
//                     task: task.title || 'Untitled Task',
//                     time: task.createdAt ? formatTimeAgo(new Date(task.createdAt)) : 'Just now',
//                     initials: initials.toUpperCase()
//                 };
//             });

//             setActivities(mappedActivities);
//         } catch (error) {
//             console.error("Activity Feed Error:", error);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         fetchLiveUpdates();
//         const interval = setInterval(fetchLiveUpdates, 60000); 
//         return () => clearInterval(interval);
//     }, [fetchLiveUpdates]);

//     const formatTimeAgo = (date: Date) => {
//         const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
//         if (seconds < 60) return 'Just now';
//         const minutes = Math.floor(seconds / 60);
//         if (minutes < 60) return `${minutes}m ago`;
//         const hours = Math.floor(minutes / 60);
//         if (hours < 24) return `${hours}h ago`;
//         return date.toLocaleDateString();
//     };

//     return (
//         <Card
//             width='w-full'
//             height='h-full'
//             padding='p-6'
//             borderRadius='rounded-2xl'
//             className='bg-white border border-[#EAECF0] shadow-sm flex flex-col'
//         >
//             <div className='flex justify-between items-center mb-6 shrink-0'>
//                 <div className='flex items-center gap-2'>
//                     <div className='p-1.5 rounded'>
//                         <Image src='/Calendar13.svg' width={24} height={24} alt='Activity' className='object-contain' />
//                     </div>
//                     <h2 className='font-bold text-xl text-[#101828]'>
//                         Team Activity Feed
//                     </h2>
//                 </div>
//                 <ViewAllButton href='/dashboard/teamleads' customColor='#1D58D8' />
//             </div>

//             <div className='flex-grow flex flex-col justify-between overflow-hidden min-h-[400px]'>
//                 {isLoading && activities.length === 0 ? (
//                     <div className="flex-1 flex items-center justify-center">
//                         <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
//                     </div>
//                 ) : activities.length === 0 ? (
//                     <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
//                         <p className="text-sm">No recent activity</p>
//                     </div>
//                 ) : (
//                     activities.map((activity, idx) => (
//                         <ActivityItem key={idx} {...activity} />
//                     ))
//                 )}
//             </div>
//         </Card>
//     );
// }