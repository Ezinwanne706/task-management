'use client';

import React, { useEffect, useState, createContext, useContext, useCallback } from 'react';
import { Plus, Loader2 } from 'lucide-react'; 

import OverviewSection from './OverviewSection';
import TeamLeadsOverview from './TeamLeadsOverview';
import TeamActivityFeed from './TeamActivityFeed';
import DepartmentMetrics from './DepartmentMetrics';
import CreateOrganizationModal from './Organization'; 

// --- CONTEXT & ACTIONS ---
import { useUser } from '@/context/UserContext'; 
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getUsersAction, User } from '@/actions/users/getAllUsers';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getProjectsAction } from '@/actions/projects/getProject';
import { getMembers } from '@/actions/members/getMembers';
import { getRolesAction } from '@/actions/roles/getAllRoles';

// 1. Context Interfaces
interface DashboardDataState {
    users: User[];
    tasks: any[];
    departments: any[];
    projects: any[];
    projectMembers: any[];
    roles: any[];
}

interface DashboardContextType extends DashboardDataState {
    isLoading: boolean; 
    refresh: () => Promise<void>;
}

const DashboardDataContext = createContext<DashboardContextType | null>(null);

export const useDashboardData = () => {
    const context = useContext(DashboardDataContext);
    if (!context) throw new Error("useDashboardData must be used within Dashboard");
    return context;
};

// 2. Header Component
function DashboardHeader() {
    return (
        <div className="text-left">
            <h1 className='font-dm-sans font-semibold text-2xl md:text-[28px] xl:text-[32px] 2xl:text-[36px] leading-tight tracking-[-0.02em] text-[#101828]'>
                Executive Dashboard
            </h1>
            <p className='font-dm-sans font-medium text-sm md:text-base xl:text-lg text-[#667085] mt-1'>
                Organization-wide overview and team performance metrics
            </p>
        </div>
    );
}

// 3. Main Dashboard Component
export default function Dashboard() {
    const { realUser } = useUser(); 
    const [isLoading, setIsLoading] = useState(true);
    const [isOrgModalOpen, setIsOrgModalOpen] = useState(false); 
    
    const [dashboardData, setDashboardData] = useState<DashboardDataState>({
        users: [],
        tasks: [],
        departments: [],
        projects: [],
        projectMembers: [],
        roles: [],
    });

    const fetchAllDashboardData = useCallback(async () => {
        const orgId = realUser?.organizationId;
        if (!orgId) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        try {
            const [deptRes, userRes, taskRes, projectRes, memberRes, roleRes] = await Promise.all([
                getDepartmentsAction({ organizationId: orgId, pageSize: 100 }),
                getUsersAction({ organizationId: orgId, pageSize: 100 }),
                getTasksAction({ organizationId: orgId, pageSize: 100 }),
                getProjectsAction({ organizationId: orgId, pageSize: 100 }),
                getMembers({ organizationId: orgId, pageSize: 100 }), 
                getRolesAction({ organizationId: orgId, pageSize: 100 })
            ]);

            setDashboardData({
                departments: deptRes?.data || [],
                users: userRes?.data || [],
                tasks: taskRes?.data || [],
                projects: projectRes?.data || [],
                projectMembers: memberRes?.data || [],
                roles: Array.isArray(roleRes?.data) ? roleRes.data : (roleRes?.data as any)?.roles || [],
            });

        } catch (error) {
            console.error("Dashboard Fetch Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [realUser?.organizationId]);

    useEffect(() => {
        fetchAllDashboardData();
    }, [fetchAllDashboardData]);

    if (isLoading) {
        return (
            <div className='min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4'>
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <DashboardDataContext.Provider value={{ ...dashboardData, isLoading, refresh: fetchAllDashboardData }}>
            {/* 
               WIDESCREEN EXPANSION FIXES:
               - Changed items-center to items-stretch so the contents pull out to the screen edges.
               - Used responsive horizontal paddings (px-*) to keep it clean but maximized.
            */}
            <div className='min-h-screen bg-[#F9FAFB] px-4 py-6 sm:p-6 md:p-8 xl:px-12 2xl:px-16 w-full flex flex-col items-stretch overflow-x-hidden'>
                <CreateOrganizationModal 
                    isOpen={isOrgModalOpen} 
                    onClose={() => setIsOrgModalOpen(false)} 
                />

                {/* 
                   THE FILL FIX: 
                   - Removed max-w-7xl and max-w-[1440px]. Replaced with w-full.
                   - Added xl:gap-8 and 2xl:gap-10 to expand vertical grid spacing on huge panels.
                */}
                <div className='w-full space-y-6 md:space-y-8 xl:space-y-10 2xl:space-y-12'>
                    
                    {/* Header wraps flawlessly at absolute width */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4 xl:pb-6">
                        <div id='dashboard' className="w-full sm:flex-1">
                            <DashboardHeader />
                        </div>
                        
                        <div className="w-full sm:w-auto flex-shrink-0">
                            <button 
                                onClick={() => setIsOrgModalOpen(true)}
                                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 bg-black text-white rounded-2xl font-black hover:bg-gray-800 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest"
                            >
                                <Plus size={16} strokeWidth={3} />
                                Create Organisation
                            </button>
                        </div>
                    </div>

                    <div id='dashboard_overview' className="w-full">
                        <OverviewSection />
                    </div>

                    {/* 
                       WIDESCREEN SIDE-BY-SIDE SPLIT:
                       - On massive screens (2xl:), we utilize a wider 2fr to 1fr or 2.2fr to 1fr grid system. 
                       - This keeps the Team Activity Feed on the right from getting awkwardly wide, while letting the Team Leads Overview claim the lions share of the ultra-wide space.
                    */}
                    <div className='grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[1.8fr_1fr] 2xl:grid-cols-[2.2fr_1fr] gap-6 xl:gap-8 2xl:gap-10 items-start lg:items-stretch w-full'>
                        <div id='dashboard_teamlead' className="w-full overflow-hidden">
                            <TeamLeadsOverview />
                        </div>
                        <div id='dashboard_teamactivity' className="w-full overflow-hidden">
                            <TeamActivityFeed />
                        </div>
                    </div>

                    <div id='dashboard_performance' className="w-full">
                        <DepartmentMetrics />
                    </div>
                </div>
            </div>
        </DashboardDataContext.Provider>
    );
}