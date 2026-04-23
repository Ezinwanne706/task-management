'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Loader2, Building2 } from 'lucide-react'; 
import DashboardHeader from './DashboardHeader';
import OverviewSection from './OverviewSection';
import TeamLeadsOverview from './TeamLeadsOverview';
import TeamActivityFeed from './TeamActivityFeed';
import DepartmentMetrics from './DepartmentMetrics';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import CreateOrganizationModal from './Organization'; 

export default function Dashboard() {
    const [hasData, setHasData] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false); 
    
    useEffect(() => {
        const checkDepartments = async () => {
            try {
                const res = await getDepartmentsAction({ pageSize: 1 });
                if (res?.success && res.data && res.data.length > 0) {
                    setHasData(true);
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

    if (isLoading) {
        return (
            <div className='min-h-screen bg-[#F9FAFB] flex items-center justify-center'>
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    /* --- EMPTY STATE VIEW (COMMENTED OUT) ---
    if (!hasData) {
        return (
            <div className='min-h-screen bg-[#F9FAFB] flex flex-col items-center justify-center p-6 text-center'>
                <div className='mb-8'>
                    <h1 className='text-3xl md:text-4xl font-bold text-[#111827] mb-3 tracking-tight'>
                        Welcome to ProTrack
                    </h1>
                    <p className='text-gray-500 text-lg font-medium'>
                        Not sure where to start? We&apos;ve got you.
                    </p>
                </div>

                <div className='w-full max-w-lg space-y-4'>
                    <button 
                        onClick={() => setIsOrgModalOpen(true)}
                        className='w-full group relative flex items-center justify-between p-5 bg-black text-white rounded-2xl shadow-xl hover:bg-gray-800 transition-all active:scale-[0.98]'
                    >
                        <div className='flex items-center gap-4'>
                            <div className='bg-white/10 p-3 rounded-xl group-hover:bg-white/20 transition-colors'>
                                <Building2 className="w-6 h-6 text-white" />
                            </div>
                            <div className='text-left'>
                                <span className='block font-bold text-sm uppercase tracking-widest'>Create Organisation</span>
                                <span className='text-[10px] text-gray-400 font-medium uppercase'>Establish your primary entity</span>
                            </div>
                        </div>
                        <Plus className='w-5 h-5 text-white/50 group-hover:rotate-90 transition-transform duration-300' />
                    </button>
                    
                    <Link href="/dashboard/departments" className='block'>
                        <div className='bg-white border border-gray-100 rounded-2xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow cursor-pointer'>
                            <div className='flex items-center gap-4'>
                                <div className='bg-[#EFF6FF] p-3 rounded-xl'>
                                    <Image src="/Department Frame .svg" alt="dept" width={24} height={24} />
                                </div>
                                <span className='font-bold text-[#374151] uppercase text-xs tracking-widest'>Create A Department</span>
                            </div>
                            <Plus className='w-4 h-4 text-gray-400' />
                        </div>
                    </Link>
                </div>
                <CreateOrganizationModal 
                    isOpen={isOrgModalOpen} 
                    onClose={() => setIsOrgModalOpen(false)} 
                />
            </div>
        );
    }
    */

    // --- MAIN DASHBOARD VIEW ---
    return (
        <div className='min-h-screen bg-[#F9FAFB] p-6 md:p-8 flex flex-col items-center'>
            <CreateOrganizationModal 
                isOpen={isOrgModalOpen} 
                onClose={() => setIsOrgModalOpen(false)} 
            />

            <div className='w-full max-w-[1350px] space-y-8'>
                
                {/* ALIGNED HEADER & BUTTON SECTION */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div id='dashboard' className="flex-1">
                        <DashboardHeader />
                    </div>
                    
                    <div className="flex-shrink-0">
                        <button 
                            onClick={() => setIsOrgModalOpen(true)}
                            className="flex items-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-black hover:bg-gray-800 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest"
                        >
                            <Plus size={18} strokeWidth={3} />
                            Create Organisation
                        </button>
                    </div>
                </div>

                <div id='dashboard_overview'>
                    <OverviewSection />
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6  items-stretch'>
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