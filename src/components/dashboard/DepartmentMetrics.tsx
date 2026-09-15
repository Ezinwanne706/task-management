'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import Card from '@/components/dashboard/Card';
// import Calendar from '../ui/Calendar';

// Import the hook from your Dashboard file
import { useDashboardData } from './Dashboard'; 

export default function DepartmentMetrics() {
    const { tasks, departments: allDepartments, isLoading } = useDashboardData();
    
    // --- Pagination State ---
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5; 

    // Reset to page 1 if data changes significantly
    useEffect(() => {
        setCurrentPage(1);
    }, [allDepartments?.length]);

    // --- Process Metrics based on Shared Data ---
    const processedMetrics = useMemo(() => {
        if (!allDepartments || !tasks) return [];

        return allDepartments.map((dept: any) => {
            const deptTasks = tasks.filter((t: any) => t.departmentId === dept.id);

            const totalTasks = deptTasks.length;
            const completedTasks = deptTasks.filter((t: any) => 
                ['DONE', 'COMPLETED'].includes((t.taskStatus || "").toUpperCase())
            ).length;

            const onTimeTasks = deptTasks.filter((t: any) => {
                const status = (t.taskStatus || "").toUpperCase();
                const isDone = status === 'DONE' || status === 'COMPLETED';
                const deadline = t.deadline || t.due_date;
                if (!isDone || !deadline) return false;
                
                const completionDate = new Date(t.updatedAt || Date.now());
                const deadlineDate = new Date(deadline);
                return completionDate.getTime() <= deadlineDate.getTime();
            }).length;

            const completion = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
            const onTime = completedTasks > 0 ? Math.round((onTimeTasks / completedTasks) * 100) : 0;

            return {
                id: dept.id,
                name: dept.name || dept.departmentName,
                completion,
                onTime
            };
        });
    }, [allDepartments, tasks]);

    // --- Local Pagination Calculation ---
    const totalDepartments = processedMetrics.length;
    const totalPages = Math.ceil(totalDepartments / pageSize);
    
    const paginatedDepartments = useMemo(() => {
        const startIndex = (currentPage - 1) * pageSize;
        return processedMetrics.slice(startIndex, startIndex + pageSize);
    }, [processedMetrics, currentPage]);

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <Card
            width='w-full'
            padding='p-6 md:p-10'
            borderRadius='rounded-[16px]'
            className='bg-white border border-[#EAECF0] shadow-sm'
        >
            <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-12 gap-4'>
                 <h2 className='font-bold text-xl text-[#101828]'>Department Metrics</h2>
                {/* <Calendar variant='header' label='Department Performance Metrics' />
                <Calendar variant='button' label='This week' /> */}
            </div>

            <div className='space-y-12 md:space-y-16 min-h-[300px]'>
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : paginatedDepartments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <p className="text-gray-500 font-medium italic">No department metrics available.</p>
                    </div>
                ) : (
                    paginatedDepartments.map((dept, idx) => (
                        <div key={dept.id || idx} className='flex flex-col gap-6 md:gap-8 group'>
                            <div className='flex flex-col md:flex-row md:items-center justify-between gap-4'>
                                <div className='self-start px-5 py-2 border border-[#EAECF0] rounded-2xl bg-white shadow-sm transition-all group-hover:border-[#1D58D8]/30 group-hover:shadow-md'>
                                    <span className='text-[14px] font-medium text-[#475467] uppercase tracking-wider'>
                                        {dept.name}
                                    </span>
                                </div>

                                <div className='flex justify-between md:justify-end gap-6 text-[13px] md:text-[14px] font-bold text-[#101828]'>
                                    <span className='flex gap-2'>
                                        <span className='font-normal text-gray-400'>Completion:</span>
                                        {dept.completion}%
                                    </span>
                                    <span className='flex gap-2'>
                                        <span className='font-normal text-gray-400'>On-time:</span>
                                        {dept.onTime}%
                                    </span>
                                </div>
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-y-6 md:gap-x-20 lg:gap-x-32'>
                                <MetricBar label='Completion Rate' value={dept.completion} />
                                <MetricBar label='On-time Delivery' value={dept.onTime} />
                            </div>

                            {idx !== paginatedDepartments.length - 1 && (
                                <div className='w-full h-[1px] bg-[#F2F4F7] mt-1 -mb-6 md:-mb-9' />
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* --- Pagination Controls --- */}
            {!isLoading && totalPages > 1 && (
                <div className='flex items-center justify-between pt-10 mt-10 border-t border-[#F2F4F7]'>
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className='flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#344054] bg-white border border-[#D0D5DD] rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all'
                    >
                        <ChevronLeft size={18} />
                        Previous
                    </button>

                    <div className='hidden sm:flex items-center gap-2'>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                className={`w-10 h-10 text-sm font-medium rounded-lg transition-all ${
                                    currentPage === pageNum
                                        ? 'bg-[#F9FAFB] text-[#1D58D8] border border-[#1D58D8]'
                                        : 'text-[#475467] hover:bg-gray-50'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className='flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#344054] bg-white border border-[#D0D5DD] rounded-lg shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all'
                    >
                        Next
                        <ChevronRight size={18} />
                    </button>
                </div>
            )}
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
                        backgroundImage: `linear-gradient(
                            45deg, 
                            rgba(255, 255, 255, 0.3) 25%, 
                            transparent 25%, 
                            transparent 50%, 
                            rgba(255, 255, 255, 0.3) 50%, 
                            rgba(255, 255, 255, 0.3) 75%, 
                            transparent 75%, 
                            transparent
                        )`,
                        backgroundSize: '20px 20px',
                    }}
                />
            </div>
        </div>
    );
}