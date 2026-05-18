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
        <div>
            <h1 className='font-dm-sans font-semibold text-[28px] leading-tight tracking-[-0.02em] text-[#101828]'>
                Executive Dashboard
            </h1>
            <p className='font-dm-sans font-medium text-base leading-tight tracking-[-0.03em] text-[#667085] mt-1'>
                Organization-wide overview and team performance metrics
            </p>
        </div>
    );
}

// 3. Main Dashboard Component
export default function Dashboard() {
    const { realUser } = useUser(); // Get the logged-in user's info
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
        // CRITICAL: Stop if we don't have an organization ID yet
        const orgId = realUser?.organizationId;
        if (!orgId) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        try {
            // Every action now includes the organizationId filter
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
            <div className='min-h-screen bg-[#F9FAFB] flex items-center justify-center'>
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <DashboardDataContext.Provider value={{ ...dashboardData, isLoading, refresh: fetchAllDashboardData }}>
            <div className='min-h-screen bg-[#F9FAFB] p-6 md:p-8 flex flex-col items-center'>
                <CreateOrganizationModal 
                    isOpen={isOrgModalOpen} 
                    onClose={() => setIsOrgModalOpen(false)} 
                />

                <div className='w-full max-w-[1350px] space-y-8'>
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

                    <div className='grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 items-stretch'>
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
        </DashboardDataContext.Provider>
    );
}