'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import Card from './Card';
import ViewAllButton from './ViewAllButton';
import ViewMoreButton from './ViewMoreButton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useUser } from '@/context/UserContext'; 

// --- API ACTIONS ---
import { getUsersAction } from '@/actions/users/getAllUsers';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';
import { getRolesAction } from '@/actions/roles/getAllRoles';
import { getMembers } from '@/actions/members/getMembers'; // Added this action

const TeamLeadCard = ({
    name,
    role,
    dept,
    activeProjects,
    overdueTasks,
    completionRate,
    initials
}: any) => {
    const isOverdue = overdueTasks > 0;
    
    return (
        <div className='py-6 border-b border-gray-100 last:border-0 group'>
            <div className='flex justify-between items-start mb-4'>
                <div className='flex gap-3'>
                    <Avatar className='h-11 w-11 border border-gray-100 shadow-sm shrink-0'>
                        <AvatarFallback className='bg-blue-50 text-blue-600 text-[12px] font-bold uppercase'>
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col'>
                        <h3 className='text-[15px] font-bold text-[#101828] leading-tight'>{name}</h3>
                        <p className='text-[12px] text-[#667085] mt-1 capitalize'>{role}</p>
                    </div>
                </div>
                <span className='px-3 py-1 bg-white border border-[#EAECF0] text-[12px] text-[#667085] rounded-lg shadow-sm font-medium'>
                    {dept}
                </span>
            </div>

            <div className='flex items-center gap-4 text-[13px] text-[#667085] mb-5'>
                <div className='flex items-center gap-2 text-[#22C556] font-medium'>
                    <Image src='/ActivePro.svg' width={14} height={14} alt='' />
                    {activeProjects} active projects
                </div>
                {isOverdue && (
                    <>
                        <span className='text-gray-200'>|</span>
                        <div className='flex items-center gap-2 text-[#DC2626] font-bold'>
                            <Image src='/Danger Triangle.svg' width={14} height={14} alt='' />
                            {overdueTasks} overdue !
                        </div>
                    </>
                )}
            </div>

            <div className='space-y-3'>
                <div className='flex justify-between items-center text-[13px]'>
                    <div className='flex items-center gap-2 text-[#667085]'>
                        <Image src='/Bolt.svg' width={14} height={14} alt='' />
                        <span>Completion Rate</span>
                    </div>
                    <span className={`font-bold ${isOverdue ? 'text-[#DC2626]' : 'text-[#22C556]'}`}>
                        {completionRate}%
                    </span>
                </div>
                <div className='w-full bg-[#F2F4F7] rounded-full h-3 overflow-hidden'>
                    <div
                        className='h-full rounded-full transition-all duration-1000 ease-out'
                        style={{
                            width: `${completionRate}%`,
                            backgroundColor: isOverdue ? '#DC2626' : '#3B82F6',
                        }}
                    />
                </div>
            </div>
            <div className='mt-5'>
                <ViewMoreButton href='/dashboard/teamleads' />
            </div>
        </div>
    );
};

export default function TeamLeadsOverview() {
    const { realUser } = useUser();
    const [leads, setLeads] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLeadsData = useCallback(async () => {
        const orgId = realUser?.organizationId;
        if (!orgId) return;

        setIsLoading(true);
        try {
            const [userRes, deptRes, roleRes] = await Promise.all([
                getUsersAction({ pageSize: 100, organizationId: orgId } as any),
                getDepartmentsAction({ pageSize: 100, organizationId: orgId } as any),
                getRolesAction({ pageSize: 100, organizationId: orgId } as any)
            ]);
            
            const depts = Array.isArray(deptRes?.data) ? deptRes.data : ((deptRes?.data as any)?.departments || []);
            const rolesData = Array.isArray(roleRes?.data) ? roleRes.data : ((roleRes?.data as any)?.roles || []);
            const allUsers = Array.isArray(userRes?.data) ? userRes.data : ((userRes?.data as any)?.users || []);

            const orgMembers = allUsers.filter((u: any) => 
                String(u.organizationId) === String(orgId)
            );

            const sortedMembers = orgMembers.sort((a: any) => 
                String(a.id) === String(realUser?.userId) ? -1 : 1
            ).slice(0, 3);

            const membersWithMetrics = await Promise.all(sortedMembers.map(async (user: any) => {
                // --- 1. Fetch TRUE Project Memberships ---
                const memberRes = await getMembers({ userId: user.id, pageSize: 100 });
                const membershipCount = memberRes.success ? memberRes.data.length : 0;

                // --- 2. Fetch Tasks (Personal + Project) ---
                const taskRes = await getTasksAction({ assigneeId: user.id, pageSize: 100 } as any);
                const rawTasks = Array.isArray(taskRes?.data?.tasks) ? taskRes.data.tasks : (Array.isArray(taskRes.data) ? taskRes.data : []);
                
                // Filter to ensure task belongs to user (Assignee or Creator)
                const allUserTasks = rawTasks.filter((t: any) => {
                    const isAssigned = t.assignees?.some((a: any) => String(a.userId || a.id) === String(user.id));
                    const isCreator = String(t.createdBy) === String(user.id);
                    return isAssigned || isCreator;
                });

                const doneTasks = allUserTasks.filter((t: any) => {
                    const status = (t.taskStatus || t.status || "").toUpperCase();
                    return status === 'DONE' || status === 'COMPLETED' || t.isCompleted === true;
                });

                const overdueCount = allUserTasks.filter((t: any) => {
                    const status = (t.taskStatus || t.status || "").toUpperCase();
                    const isDone = status === 'DONE' || status === 'COMPLETED' || t.isCompleted === true;
                    const deadline = t.dueDate || t.endDate || t.deadline;
                    if (isDone || !deadline) return false;
                    return new Date(deadline).getTime() < Date.now();
                }).length;

                const userRole = rolesData.find((r: any) => String(r.id) === String(user.roleId));
                const userDept = depts.find((d: any) => String(d.id || d.departmentId) === String(user.departmentId));

                return { 
                    ...user, 
                    overdueTasks: overdueCount, 
                    completionRate: allUserTasks.length > 0 ? Math.round((doneTasks.length / allUserTasks.length) * 100) : 0, 
                    activeProjects: membershipCount, 
                    deptName: userDept ? (userDept.name || userDept.departmentName) : 'General',
                    roleName: userRole ? userRole.name.replace(/_/g, ' ') : 'Member'
                };
            }));

            setLeads(membersWithMetrics);
        } catch (error) {
            console.error("Dashboard Leads Sync Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, [realUser?.organizationId, realUser?.userId]);

    useEffect(() => {
        fetchLeadsData();
    }, [fetchLeadsData]);

    const getInitials = (fName: string, lName: string) => 
        `${fName?.[0] || ''}${lName?.[0] || ''}`.toUpperCase();

    return (
        <Card padding='p-8' borderRadius='rounded-2xl' className="bg-white border border-[#EAECF0]">
            <div className='flex justify-between items-center mb-10'>
                <div className='flex items-center gap-3'>
                    <div className='p-1.5'>
                        <Image src='/Calendar13.svg' width={24} height={24} alt='' />
                    </div>
                    <h2 className='font-bold text-[20px] text-[#101828]'>Team Overview</h2>
                </div>
                <ViewAllButton href='/dashboard/teamleads' />
            </div>

            <div className='flex flex-col min-h-[200px]'>
                {isLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : leads.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 text-sm font-medium">
                        No team members found for this organization.
                    </div>
                ) : (
                    leads.map((member) => (
                        <TeamLeadCard
                            key={member.id}
                            name={`${member.firstName} ${member.lastName || ''}`}
                            role={member.roleName}
                            dept={member.deptName}
                            initials={getInitials(member.firstName, member.lastName)}
                            activeProjects={member.activeProjects}
                            overdueTasks={member.overdueTasks}
                            completionRate={member.completionRate}
                        />
                    ))
                )}
            </div>
        </Card>
    );
}

// 'use client';

// import React, { useEffect, useState, useCallback } from 'react';
// import Image from 'next/image';
// import { Loader2 } from 'lucide-react';
// import Card from './Card';
// import ViewAllButton from './ViewAllButton';
// import ViewMoreButton from './ViewMoreButton';
// import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// // --- API ACTIONS ---
// import { getUsersAction } from '@/actions/users/getAllUsers';
// import { getTasksAction } from '@/actions/tasks/getAllTask';
// import { getDepartmentsAction } from '@/actions/departments/getDepartment';
// import { getRolesAction } from '@/actions/roles/getAllRoles';

// // --- TEAM LEAD CARD COMPONENT ---
// const TeamLeadCard = ({
//     name,
//     role,
//     dept,
//     activeProjects,
//     overdueTasks,
//     completionRate,
//     initials
// }: any) => {
//     const isOverdue = overdueTasks > 0;
//     const [width, setWidth] = React.useState(0);

//     React.useEffect(() => {
//         const timer = setTimeout(() => {
//             setWidth(completionRate);
//         }, 100);
//         return () => clearTimeout(timer);
//     }, [completionRate]);

//     return (
//         <div className='py-6 border-b border-gray-100 last:border-0 group'>
//             <div className='flex justify-between items-start mb-4'>
//                 <div className='flex gap-3'>
//                     <Avatar className='h-11 w-11 border border-gray-100 shadow-sm shrink-0'>
//                         <AvatarFallback className='bg-blue-50 text-blue-600 text-[12px] font-bold'>
//                             {initials}
//                         </AvatarFallback>
//                     </Avatar>

//                     <div className='flex flex-col'>
//                         <h3 className='text-[15px] font-bold text-[#101828] leading-tight'>
//                             {name}
//                         </h3>
//                         <p className='text-[12px] text-[#667085] mt-1 capitalize'>{role}</p>
//                     </div>
//                 </div>

//                 <span className='px-3 py-1 bg-white border border-[#EAECF0] text-[12px] text-[#667085] rounded-lg shadow-sm font-medium'>
//                     {dept}
//                 </span>
//             </div>

//             <div className='flex items-center gap-4 text-[13px] text-[#667085] mb-5'>
//                 <div className='flex items-center gap-2 text-[#22C556] font-medium'>
//                     <Image src='/ActivePro.svg' width={14} height={14} alt='' />
//                     {activeProjects} active projects
//                 </div>
//                 {isOverdue && (
//                     <>
//                         <span className='text-gray-200'>|</span>
//                         <div className='flex items-center gap-2 text-[#DC2626] font-bold'>
//                             <Image src='/Danger Triangle.svg' width={14} height={14} alt='' />
//                             {overdueTasks} overdue !
//                         </div>
//                     </>
//                 )}
//             </div>

//             <div className='space-y-3'>
//                 <div className='flex justify-between items-center text-[13px]'>
//                     <div className='flex items-center gap-2 text-[#667085]'>
//                         <Image src='/Bolt.svg' width={14} height={14} alt='' />
//                         <span>Completion Rate</span>
//                     </div>
//                     <span className={`font-bold ${isOverdue ? 'text-[#DC2626]' : 'text-[#22C556]'}`}>
//                         {completionRate}%
//                     </span>
//                 </div>

//                 <div className='w-full bg-[#F2F4F7] rounded-full h-3 overflow-hidden'>
//                     <div
//                         className='h-full rounded-full transition-all duration-1000 ease-out'
//                         style={{
//                             width: `${width}%`,
//                             backgroundColor: isOverdue ? '#DC2626' : '#3B82F6',
//                             backgroundImage:
//                                 'linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)',
//                             backgroundSize: '25px 25px',
//                         }}
//                     />
//                 </div>
//             </div>

//             <div className='mt-5'>
//                 <ViewMoreButton href='/dashboard/teamleads' />
//             </div>
//         </div>
//     );
// };

// // --- MAIN TEAM LEADS OVERVIEW ---
// export default function TeamLeadsOverview() {
//     const [leads, setLeads] = useState<any[]>([]);
//     const [isLoading, setIsLoading] = useState(true);

//     const fetchLeadsData = useCallback(async () => {
//         setIsLoading(true);
//         try {
//             // Fetch Users, Departments, and Roles in parallel
//             const [userRes, deptRes, roleRes] = await Promise.all([
//                 getUsersAction({ pageSize: 3 }),
//                 getDepartmentsAction({ pageSize: 100 }),
//                 getRolesAction({ pageSize: 100 })
//             ]);
            
//             const depts = deptRes.data || [];
//             const rolesData = roleRes.data?.roles || [];
//             const dataArray = userRes.data || [];

//             const leadsWithMetrics = await Promise.all(dataArray.map(async (user: any) => {
//                 const taskRes = await getTasksAction({ assigneeId: user.id, pageSize: 100 });
//                 const tasks = Array.isArray(taskRes.data) ? taskRes.data : [];
                
//                 const doneTasks = tasks.filter((t: any) => {
//                     const status = (t.taskStatus || t.status || "").toUpperCase();
//                     return status === 'DONE' || status === 'COMPLETED';
//                 });

//                 const overdueCount = tasks.filter((t: any) => {
//                     const status = (t.taskStatus || t.status || "").toUpperCase();
//                     const isDone = status === 'DONE' || status === 'COMPLETED';
//                     const deadline = t.deadline || t.due_date || t.dueDate;
//                     if (isDone || !deadline) return false;
//                     return new Date(deadline).getTime() < Date.now();
//                 }).length;

//                 // Match Role and Department
//                 const role = rolesData.find((r: any) => r.id === user.roleId);
//                 const dept = depts.find((d: any) => (d.id === user.departmentId || d.departmentId === user.departmentId));

//                 return { 
//                     ...user, 
//                     overdueTasks: overdueCount, 
//                     completionRate: tasks.length > 0 ? Math.round((doneTasks.length / tasks.length) * 100) : 0, 
//                     activeProjects: new Set(tasks.map((t: any) => t.projectId).filter(Boolean)).size,
//                     deptName: dept ? (dept.name || dept.departmentName) : 'General',
//                     roleName: role ? role.name.replace(/_/g, ' ') : 'Team Lead'
//                 };
//             }));

//             setLeads(leadsWithMetrics);
//         } catch (error) {
//             console.error("Error syncing dashboard leads:", error);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         fetchLeadsData();
//     }, [fetchLeadsData]);

//     const getInitials = (firstName: string, lastName: string) => {
//         return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
//     };

//     return (
//         <Card padding='p-8' borderRadius='rounded-2xl'>
//             <div className='flex justify-between items-center mb-10'>
//                 <div className='flex items-center gap-3'>
//                     <div className='rounded-lg flex items-center justify-center shrink-0'>
//                         <Image src='/Calendar13.svg' width={24} height={24} alt='Calendar' className='object-contain' />
//                     </div>
//                     <h2 className='font-bold text-[20px] text-[#101828]'>
//                         Team Leads Overview
//                     </h2>
//                 </div>
//                 <ViewAllButton href='/dashboard/teamleads' />
//             </div>

//             <div className='flex flex-col min-h-[200px]'>
//                 {isLoading ? (
//                     <div className="flex-1 flex items-center justify-center">
//                         <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
//                     </div>
//                 ) : leads.length === 0 ? (
//                     <div className="text-center py-10 text-gray-400 text-sm font-medium">
//                         No team leads currently active.
//                     </div>
//                 ) : (
//                     leads.map((lead) => (
//                         <TeamLeadCard
//                             key={lead.id}
//                             name={`${lead.firstName} ${lead.lastName}`}
//                             role={lead.roleName}
//                             dept={lead.deptName}
//                             initials={getInitials(lead.firstName, lead.lastName)}
//                             activeProjects={lead.activeProjects}
//                             overdueTasks={lead.overdueTasks}
//                             completionRate={lead.completionRate}
//                         />
//                     ))
//                 )}
//             </div>
//         </Card>
//     );
// }