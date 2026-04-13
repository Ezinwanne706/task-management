/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import Card from './Card';
import ViewAllButton from './ViewAllButton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// --- API ACTIONS ---
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getUsersAction } from '@/actions/users/getAllUsers';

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
    const [activities, setActivities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLiveUpdates = useCallback(async () => {
        setIsLoading(true);
        try {
            const [taskRes, userRes] = await Promise.all([
                // REMOVED unsupported sortBy and sortOrder to fix build error
                getTasksAction({ 
                    pageSize: 15, // Fetch slightly more to ensure we have recent items
                }),
                getUsersAction({ pageSize: 100 }) 
            ]);

            const rawTasks = Array.isArray(taskRes.data) ? taskRes.data : [];
            const allUsers = Array.isArray(userRes.data) ? userRes.data : [];

            // --- MANUAL SORTING ---
            // Sort by createdAt in frontend since API doesn't support sortBy
            const tasks = [...rawTasks].sort((a: any, b: any) => {
                const dateA = new Date(a.createdAt || a.createdAtDate || 0).getTime();
                const dateB = new Date(b.createdAt || b.createdAtDate || 0).getTime();
                return dateB - dateA; // Newest first
            }).slice(0, 6); // Take top 6 for the feed

            const mappedActivities = tasks.map((task: any) => {
                const aId = task.assigneeId;
                const user = allUsers.find((u: any) => 
                    String(u.id) === String(aId) || 
                    String(u.userId) === String(aId)
                );

                const status = (task.taskStatus || task.status || "").toUpperCase();
                let action = 'added a new task';
                
                if (status === 'DONE' || status === 'COMPLETED') {
                    action = 'completed task';
                } else if (status === 'IN_PROGRESS') {
                    action = 'started working on';
                }

                const fName = user?.firstName || "";
                const lName = user?.lastName || "";
                
                const fullName = (fName || lName) ? `${fName} ${lName}`.trim() : 'Team Member';
                const initials = (fName && lName) 
                    ? `${fName[0]}${lName[0]}` 
                    : fName ? fName.substring(0, 2) : "TM";

                return {
                    name: fullName,
                    action: action,
                    task: task.title || task.name || 'Untitled Task',
                    time: task.createdAt ? formatTimeAgo(new Date(task.createdAt)) : 'Just now',
                    initials: initials.toUpperCase()
                };
            });

            setActivities(mappedActivities);
        } catch (error) {
            console.error("Activity Feed Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLiveUpdates();
        const interval = setInterval(fetchLiveUpdates, 60000); 
        return () => clearInterval(interval);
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
        <Card
            width='w-full'
            height='h-full'
            padding='p-6'
            borderRadius='rounded-2xl'
            className='bg-white border border-[#EAECF0] shadow-sm flex flex-col'
        >
            <div className='flex justify-between items-center mb-6 shrink-0'>
                <div className='flex items-center gap-2'>
                    <div className='p-1.5 rounded'>
                        <Image src='/Calendar13.svg' width={24} height={24} alt='Activity' className='object-contain' />
                    </div>
                    <h2 className='font-bold text-xl text-[#101828]'>
                        Team Activity Feed
                    </h2>
                </div>
                <ViewAllButton href='/dashboard/teamleads' customColor='#1D58D8' />
            </div>

            <div className='flex-grow flex flex-col justify-between overflow-hidden min-h-[400px]'>
                {isLoading && activities.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="animate-spin text-blue-600 w-8 h-8" />
                    </div>
                ) : (
                    activities.map((activity, idx) => (
                        <ActivityItem
                            key={idx}
                            {...activity}
                        />
                    ))
                )}
            </div>
        </Card>
    );
}