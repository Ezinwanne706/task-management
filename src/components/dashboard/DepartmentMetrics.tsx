'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import Card from './Card';
import Calendar from '../ui/Calendar';

// --- API ACTIONS ---
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getTasksAction } from '@/actions/tasks/getAllTask';

export default function DepartmentMetrics() {
    const [departments, setDepartments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchDepartmentMetrics = useCallback(async () => {
        setIsLoading(true);
        try {
            // Fetch departments and all tasks in parallel to avoid N+1 query issues
            const [deptRes, taskRes] = await Promise.all([
                getDepartmentsAction({ pageSize: 100 }),
                getTasksAction({ pageSize: 100 }) // Fetching bulk to filter locally
            ]);

            const deptData = deptRes.data || [];
            const allTasks = Array.isArray(taskRes.data) ? taskRes.data : [];

            // Process metrics locally to satisfy GetTasksParams type constraints
            const metrics = deptData.map((dept: any) => {
                // Filter tasks belonging to this department ID
                const tasks = allTasks.filter((t: any) => t.departmentId === dept.id);

                const totalTasks = tasks.length;
                const completedTasks = tasks.filter((t: any) => 
                    ['DONE', 'COMPLETED'].includes((t.taskStatus || "").toUpperCase())
                ).length;

                const onTimeTasks = tasks.filter((t: any) => {
                    const status = (t.taskStatus || "").toUpperCase();
                    const isDone = status === 'DONE' || status === 'COMPLETED';
                    const deadline = t.deadline || t.due_date;
                    if (!isDone || !deadline) return false;
                    return new Date(t.updatedAt || Date.now()).getTime() <= new Date(deadline).getTime();
                }).length;

                const completion = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                const onTime = completedTasks > 0 ? Math.round((onTimeTasks / completedTasks) * 100) : 0;

                return {
                    name: dept.name || dept.departmentName,
                    completion,
                    onTime
                };
            });

            setDepartments(metrics);
        } catch (error) {
            console.error("Error fetching department metrics:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDepartmentMetrics();
    }, [fetchDepartmentMetrics]);

    return (
        <Card
            width='w-full'
            padding='p-6 md:p-10'
            borderRadius='rounded-[16px]'
            className='bg-white border border-[#EAECF0] shadow-sm'
        >
            <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-12 gap-4'>
                <Calendar variant='header' label='Department Performance Metrics' />
                <Calendar variant='button' label='This week' />
            </div>

            <div className='space-y-12 md:space-y-16 min-h-[300px]'>
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : (
                    departments.map((dept, idx) => (
                        <div key={idx} className='flex flex-col gap-6 md:gap-8 group'>
                            <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
                                <div className='self-start px-5 py-2 border border-[#EAECF0] rounded-2xl bg-white shadow-sm transition-all group-hover:border-[#1D58D8]/30 group-hover:shadow-md'>
                                    <span className='text-[14px] font-medium text-[#475467] uppercase tracking-wider'>
                                        {dept.name}
                                    </span>
                                </div>

                                <div className='flex justify-between md:justify-end gap-6 text-[13px] md:text-[14px] font-bold text-[#101828]'>
                                    <span className='flex gap-2'>
                                        <span className='font-medium text-gray-400'>Completion:</span>
                                        {dept.completion}%
                                    </span>
                                    <span className='flex gap-2'>
                                        <span className='font-medium text-gray-400'>On-time:</span>
                                        {dept.onTime}%
                                    </span>
                                </div>
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-y-6 md:gap-x-20 lg:gap-x-32'>
                                <MetricBar label='Completion Rate' value={dept.completion} />
                                <MetricBar label='On-time Delivery' value={dept.onTime} />
                            </div>

                            {idx !== departments.length - 1 && (
                                <div className='w-full h-[1px] bg-[#F2F4F7] mt-1 -mb-6 md:-mb-9' />
                            )}
                        </div>
                    ))
                )}
            </div>
        </Card>
    );
}

function MetricBar({ label, value }: { label: string; value: number }) {
    const useBlue = value >= 60;
    const [width, setWidth] = React.useState(0);

    React.useEffect(() => {
        const timer = setTimeout(() => setWidth(value), 100);
        return () => clearTimeout(timer);
    }, [value]);

    return (
        <div className='flex flex-col w-full'>
            <span className='text-[14px] text-[#475467] font-medium mb-1.5'>{label}</span>
            <div className='w-full bg-[#F2F4F7] rounded-full h-[10px] md:h-[12px] overflow-hidden'>
                <div
                    className='h-full rounded-full transition-all duration-1000 ease-out'
                    style={{
                        width: `${width}%`,
                        backgroundColor: useBlue ? '#4482F6' : '#F04438',
                        backgroundImage:
                            'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
                        backgroundSize: '25px 25px',
                    }}
                />
            </div>
        </div>
    );
}