'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Check, CheckCircle, Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

import ProjectDetailsStep from './ProjectDetailsStep';
import AddMembersStep from './AddMembersStep';
import AddApprovalLevel from './AddApprovalLevel';
import ReviewStep from './ReviewStep';

import { useProjects } from '@/context/ProjectContext';
import { useUser } from '@/context/UserContext'; 
import { createProject, CreateProjectPayload } from '@/actions/projects/createProject';
import { getUsersAction, User } from '@/actions/users/getAllUsers';
import { getDepartmentsAction } from '@/actions/departments/getDepartment';

type FormData = {
    title: string; 
    description: string;
    deadline: string;
    priority: 'low' | 'mid' | 'high';
    teamLeads: string[]; 
    approvalLevelId: string;
    // Display-only — captured at selection time so ReviewStep can show
    // the chosen level's details without a second fetch.
    approvalLevelType: string;
    approvalLevelGroupNames: string[];
};

const slugify = (text: string) => {
    return text.toString().toLowerCase().trim()
      .replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-');    
};

export default function CreateProject() {
    const router = useRouter();
    const { addProject } = useProjects();
    const { realUser } = useUser(); 
    
    const [currentStep, setCurrentStep] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [approvalLevelSearchQuery, setApprovalLevelSearchQuery] = useState('');
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [allDepartments, setAllDepartments] = useState<any[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState<FormData>({
        title: '', 
        description: '',
        deadline: '',
        priority: 'low',
        teamLeads: [],
        approvalLevelId: '',
        approvalLevelType: '',
        approvalLevelGroupNames: [],
    });

    useEffect(() => {
        const loadData = async () => {
            setUsersLoading(true);
            try {
                const [userRes, deptRes] = await Promise.all([
                    getUsersAction({ pageSize: 100 }),
                    getDepartmentsAction({ pageSize: 100 }),
                ]);
                if (userRes.success) setAllUsers(userRes.data);
                if (deptRes.success) setAllDepartments(deptRes.data);
            } finally {
                setUsersLoading(false);
            }
        };
        loadData();
    }, [realUser?.organizationId]);

    const steps = [
        { id: 1, title: 'Project Information' },
        { id: 2, title: 'Add Members' },
        { id: 3, title: 'Approval Level' },
        { id: 4, title: 'Review & Confirm' },
    ];

    const handleNext = () => {
        if (currentStep === 1) {
            if (!formData.title.trim() || !formData.deadline) {
                toast.error('Please fill in required fields.');
                return;
            }
        } else if (currentStep === 2) {
            if (formData.teamLeads.length === 0) {
                toast.error('Please select at least one team lead.');
                return;
            }
        } else if (currentStep === 3) {
            if (!formData.approvalLevelId) {
                toast.error('Please select an approval level.');
                return;
            }
        }
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const handleToggleTeamLead = (id: string) => {
        setFormData((prev) => ({
            ...prev,
            teamLeads: prev.teamLeads.includes(id)
                ? prev.teamLeads.filter((l) => l !== id)
                : [...prev.teamLeads, id],
        }));
    };

    const handleRemoveTeamLead = (id: string) => {
        setFormData((prev) => ({
            ...prev,
            teamLeads: prev.teamLeads.filter(itemId => itemId !== id)
        }));
    };

    const handleSelectApprovalLevel = (id: string, level?: { levelType: string; groupNames: string[] }) => {
        setFormData((prev) => {
            const isDeselecting = prev.approvalLevelId === id;
            return {
                ...prev,
                approvalLevelId: isDeselecting ? '' : id,
                approvalLevelType: isDeselecting ? '' : (level?.levelType || ''),
                approvalLevelGroupNames: isDeselecting ? [] : (level?.groupNames || []),
            };
        });
    };

    const handleSubmit = async () => {
        const creatorId = realUser?.userId;
        const orgId = realUser?.organizationId;

        if (!creatorId || !orgId) {
            toast.error("User session data incomplete. Please log in again.");
            return;
        }

        setIsSubmitting(true);
        try {
            const combinedUserIds = Array.from(new Set([...formData.teamLeads, creatorId]));
            const payload: CreateProjectPayload = {
                title: formData.title,
                description: formData.description || " ",
                deadline: new Date(formData.deadline).toISOString(),
                dueDate: new Date(formData.deadline).toISOString(),
                organizationId: orgId,
                userIds: combinedUserIds,
                projectPriority: formData.priority === 'mid' ? 'MEDIUM' : (formData.priority.toUpperCase() as 'LOW' | 'HIGH'),
                approvalLevelId: ''
            };

            (payload as any).approvalLevelId = formData.approvalLevelId;

            const response = await createProject(payload);

            if (response && (response.status || response.message)) {
                const finalSlug = `${slugify(formData.title)}-${response.data.id.split('-').pop()?.toLowerCase()}`;

                const finalProjectData = {
                    ...response.data,
                    id: response.data.id || '',
                    slug: finalSlug,
                    teamLeads: combinedUserIds, 
                    title: formData.title, 
                    projectPriority: payload.projectPriority, 
                    progress: 0, 
                    tasks: { completed: 0, total: 0, dueSoon: 0 },
                    members: response.data.members || response.data.users || combinedUserIds.map(id => ({ id, userId: id })),
                };

                addProject(finalProjectData); 
                toast.success('Project created successfully!');
                setIsSuccess(true);
                setTimeout(() => router.push(`/dashboard/projects/${finalSlug}`), 1500);
            } else {
                toast.error(response?.message || 'Failed to create project');
            }
        } catch (error: any) {
            toast.error(error.message || 'An unexpected error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className='min-h-screen bg-white flex items-center justify-center'>
                <div className='text-center'>
                    <CheckCircle className='h-16 w-16 text-green-600 mx-auto mb-4' />
                    <h2 className='text-2xl font-bold text-gray-900'>Project Created!</h2>
                    <p className='text-gray-500 mt-2 font-medium'>Redirecting to your new project...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-white'>
            <Toaster position="top-right" />
            <div className='flex flex-col lg:flex-row h-full min-h-screen'>
                {/* Stepper Sidebar */}
                <div className='lg:w-1/4 p-12 bg-white'>
                    <nav>
                        <ol className='space-y-0'>
                            {steps.map((step) => (
                                <li key={step.id} className='relative pb-16 last:pb-0'>
                                    {step.id < steps.length && (
                                        <div className={`absolute left-[21px] top-11 w-0.5 h-12 ${step.id < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} />
                                    )}
                                    <div className='flex items-center'>
                                        <span className={`h-11 w-11 flex items-center justify-center rounded-full font-bold ${
                                            step.id <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
                                        }`}>
                                            {step.id < currentStep ? <Check className='h-6 w-6' /> : step.id}
                                        </span>
                                        <span className={`ml-5 text-sm font-bold ${step.id === currentStep ? 'text-blue-600' : 'text-gray-400'}`}>
                                            {step.title}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </nav>
                </div>

                {/* Content Area */}
                <div className='flex-1 p-12 overflow-y-auto'>
                    <div className='max-w-3xl mx-auto space-y-8'>
                        <div className='bg-white rounded-3xl'>
                            {currentStep === 1 && (
                                <ProjectDetailsStep formData={formData} handleInputChange={(e) => {
                                    const { name, value } = e.target;
                                    setFormData(prev => ({ ...prev, [name]: value }));
                                }} />
                            )}
                            {currentStep === 2 && (
                                <AddMembersStep 
                                    formData={formData} users={allUsers} departments={allDepartments}
                                    isLoading={usersLoading} searchQuery={searchQuery} setSearchQuery={setSearchQuery} 
                                    handleToggleTeamLead={handleToggleTeamLead} handleRemoveTeamLead={handleRemoveTeamLead} 
                                />
                            )}
                            {currentStep === 3 && (
                                <AddApprovalLevel
                                    formData={formData}
                                    searchQuery={approvalLevelSearchQuery}
                                    setSearchQuery={setApprovalLevelSearchQuery}
                                    handleSelectApprovalLevel={handleSelectApprovalLevel}
                                />
                            )}
                            {currentStep === 4 && (
                                <ReviewStep formData={{...formData, teamLeads: Array.from(new Set([...formData.teamLeads, realUser?.userId || '']))}} users={allUsers} />
                            )}
                        </div>

                        {/* Actions */}
                        <div className='flex justify-between pt-10 border-t border-gray-100'>
                            <button 
                                onClick={() => currentStep > 1 && setCurrentStep(c => c - 1)} 
                                disabled={currentStep === 1 || isSubmitting} 
                                className={`text-sm font-bold transition-colors ${currentStep === 1 ? 'text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Previous Step
                            </button>
                            <div className='flex gap-4'>
                                <button onClick={() => router.back()} disabled={isSubmitting} className='px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50'>
                                    Cancel
                                </button>
                                <button 
                                    onClick={currentStep < 4 ? handleNext : handleSubmit} 
                                    disabled={isSubmitting} 
                                    className='px-8 py-3 bg-black text-white font-bold rounded-2xl flex items-center gap-2 hover:bg-gray-800 transition-all active:scale-95 disabled:bg-gray-400'
                                >
                                    {isSubmitting ? (
                                        <><Loader2 className="animate-spin h-4 w-4" /><span>Launching...</span></>
                                    ) : (
                                        <span className="flex items-center gap-2">
                                            {currentStep < 4 ? (
                                                <>Proceed <ArrowRight size={16} strokeWidth={3} className="mt-0.5" /></>
                                            ) : (
                                                'Create Project'
                                            )}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}