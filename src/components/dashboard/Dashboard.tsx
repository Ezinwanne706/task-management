'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Loader2 } from 'lucide-react'; // Added Loader2 for better UX
import DashboardHeader from './DashboardHeader';
import OverviewSection from './OverviewSection';
import TeamLeadsOverview from './TeamLeadsOverview';
import TeamActivityFeed from './TeamActivityFeed';
import DepartmentMetrics from './DepartmentMetrics';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';

export default function Dashboard() {
    const [hasData, setHasData] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        const checkDepartments = async () => {
            try {
                // Fetch actual departments from the system
                const res = await getDepartmentsAction({ pageSize: 1 });
                
                if (res?.success && res.data && res.data.length > 0) {
                    setHasData(true);
                    // Keep localStorage in sync for other parts of the app if needed
                    localStorage.setItem('hasDepartments', 'true');
                } else {
                    setHasData(false);
                    localStorage.setItem('hasDepartments', 'false');
                }
            } catch (error) {
                console.error("Failed to fetch departments:", error);
                setHasData(false);
            } finally {
                setIsLoading(false);
            }
        };

        checkDepartments();
    }, []);

    // Show a loading spinner while checking the database
    if (isLoading) {
        return (
            <div className='min-h-screen bg-[#F9FAFB] flex items-center justify-center'>
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (!hasData) {
        return (
            <div className='min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6 text-center'>
                <div className='mb-8'>
                    <h1 className='text-3xl md:text-4xl font-bold text-[#111827] mb-3'>
                        Welcome to ProTrack
                    </h1>
                    <p className='text-gray-500 text-lg'>
                        Not sure where to start? We&apos;ve got you.
                    </p>
                </div>

                {/* The "Create A Department" Card */}
                <Link href="/dashboard/departments" className='w-full max-w-lg'>
                    <div className='bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow cursor-pointer'>
                        <div className='flex items-center gap-4'>
                            <div className='bg-[#EFF6FF] p-3 rounded-xl'>
                                <Image src="/Department Frame .svg" alt="dept" width={24} height={24} />
                            </div>
                            <span className='font-semibold text-[#374151]'>Create A Department</span>
                        </div>
                        <div className='border border-gray-200 rounded-md p-0.5'>
                            <Plus className='w-4 h-4 text-gray-400' />
                        </div>
                    </div>
                </Link>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-[#F9FAFB] p-6 md:p-8 flex flex-col items-center'>
            {/* Max-width wrapper to keep everything centered and responsive */}
            <div className='w-full max-w-[1350px] space-y-8'>
                <div id='dashboard'>
                    <DashboardHeader />
                </div>
                <div id='dashboard_overview'>
                    <OverviewSection />
                </div>
                <div className='grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-start'>
                    <div id='dashboard_teamlead'>
                        <TeamLeadsOverview />
                    </div>
                    <div id='dashboard_teamactivity'>
                        <TeamActivityFeed />
                    </div>
                </div>
                <div id='dashboard_performance'>
                    <DepartmentMetrics />
                </div>
            </div>
        </div>
    );
}