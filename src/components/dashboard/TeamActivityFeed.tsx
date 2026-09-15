'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import Card from '@/components/dashboard/Card';
import ViewAllButton from '@/components/dashboard/ViewAllButton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useUser } from '@/context/UserContext';

// --- API ACTIONS ---
import { getRecentActivity } from '@/actions/analytics/getRecentActivity';
import { getUsersAction } from '@/actions/users/getAllUsers';

export default function TeamActivityFeed() {
    const { realUser } = useUser();
    const [activities, setActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLiveUpdates = useCallback(async () => {
        if (!realUser?.organizationId) return;

        setIsLoading(true);
        try {
            // 1. Fetch activities and users in parallel
            const [activityRes, usersRes] = await Promise.all([
                getRecentActivity({
                    organizationId: realUser.organizationId,
                    timeRange: 'last7days',
                    topLimit: 10,
                }),
                getUsersAction({ pageSize: 100 }) 
            ]);

            if (activityRes?.success && activityRes.data) {
                const { recentTasks = [], recentProjects = [] } = activityRes.data;
                const userList = Array.isArray(usersRes.data) ? usersRes.data : [];
                
                // Create a lookup map for O(1) user identification
                const userMap = new Map(userList.map((u: any) => [String(u.id || u.userId), u]));

                const getMemberInfo = (userId: string) => {
                    const user = userMap.get(String(userId));
                    if (!user) return { name: "Team Member", initials: "TM" };
                    const fName = user.firstName || "";
                    const lName = user.lastName || "";
                    return {
                        name: `${fName} ${lName}`.trim(),
                        initials: (fName[0] || "T") + (lName[0] || "M")
                    };
                };

                // 2. Map Tasks
                const taskItems = recentTasks.map((task: any) => {
                    const member = getMemberInfo(task.createdBy);
                    return {
                        ...member,
                        action: task.taskStatus === 'DONE' ? "completed task" : "created task",
                        target: task.title || "Untitled Task",
                        time: task.createdAt,
                        type: 'TASK'
                    };
                });

                // 3. Map Projects
                const projectItems = recentProjects.map((proj: any) => {
                    const member = getMemberInfo(proj.createdBy);
                    return {
                        ...member,
                        action: "created project",
                        target: proj.projectName || proj.title || "New Project",
                        time: proj.createdAt,
                        type: 'PROJECT'
                    };
                });

                // 4. Combine and Sort
                const combined = [...taskItems, ...projectItems]
                    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
                    .slice(0, 8)
                    .map(item => ({
                        ...item,
                        time: formatTimeAgo(new Date(item.time))
                    }));

                setActivities(combined);
            }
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
                    <h2 className='font-bold text-xl text-[#101828]'>Team Activity</h2>
                </div>
                <ViewAllButton href='/dashboard/teamleads' customColor='#1D58D8' />
            </div>

            <div className='flex-grow flex flex-col overflow-hidden min-h-[400px]'>
                {isLoading && activities.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
                    </div>
                ) : activities.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                        No recent activity found.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {activities.map((activity, idx) => (
                            <ActivityItem key={idx} {...activity} />
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
}

function ActivityItem({ name, action, target, time, initials }: any) {
    return (
        <div className="flex gap-4 py-4 group items-start">
            <Avatar className={`h-10 w-10 shrink-0 border border-gray-100 `}>
                <AvatarFallback className={'bg-blue-50 text-[#1D58D8] text-[10px] font-bold uppercase'}>
                    {initials}
                </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
                <p className="text-[14px] leading-snug text-[#344054]">
                    <span className="font-bold text-[#101828]">{name}</span> {action}
                </p>
                <p className="text-[14px] font-semibold italic text-[#667085] truncate mt-0.5">
                    “{target}”
                </p>
                <div className="flex items-center gap-2 mt-1">
                   <p className="text-[11px] text-[#98A2B3] font-medium">{time}</p>
                   {/* <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase ${isProject ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                        {type}
                   </span> */}
                </div>
            </div>
        </div>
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