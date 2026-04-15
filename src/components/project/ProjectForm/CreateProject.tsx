/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Check, CheckCircle, Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

import ProjectDetailsStep from './ProjectDetailsStep';
import AddMembersStep from './AddMembersStep';
import ReviewStep from './ReviewStep';

import { useProjects } from '@/context/ProjectContext';
import { useUser } from '@/context/UserContext'; 
import { createProject, CreateProjectPayload } from '@/actions/projects/createProject';
import { getUsersAction, User } from '@/actions/users/getAllUsers';

type FormData = {
    title: string; 
    description: string;
    deadline: string;
    priority: 'low' | 'mid' | 'high';
    teamLeads: string[]; 
};

export default function CreateProject() {
    const router = useRouter();
    const { addProject } = useProjects();
    const { realUser } = useUser(); 
    
    const [currentStep, setCurrentStep] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState<FormData>({
        title: '', 
        description: '',
        deadline: '',
        priority: 'low',
        teamLeads: [],
    });

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const res = await getUsersAction({ pageSize: 100, status: 'ACTIVE' });
                if (res.success) setAllUsers(res.data);
            } finally {
                setUsersLoading(false);
            }
        };
        loadUsers();
    }, []);

    const steps = [
        { id: 1, title: 'Project Information' },
        { id: 2, title: 'Add Members' },
        { id: 3, title: 'Review & Confirm' },
    ];

    const handleNext = () => {
        if (currentStep === 1) {
            if (!formData.title.trim() || !formData.deadline) {
                toast.error('Please fill in required fields.');
                return;
            }
        } else if (currentStep === 2) {
            // Logic updated: Allow next if the current user exists, 
            // even if they haven't picked others yet.
            if (formData.teamLeads.length === 0 && !realUser?.userId) {
                toast.error('Please select at least one team lead.');
                return;
            }
        }
        if (currentStep < 3) setCurrentStep(currentStep + 1);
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

    const handleSubmit = async () => {
        const creatorId = realUser?.userId;
        
        if (!creatorId) {
            toast.error("User session not found. Please log in again.");
            return;
        }

        setIsSubmitting(true);
        try {
            // Automatically ensure creator is in the array and remove duplicates
            const combinedUserIds = Array.from(
                new Set([...formData.teamLeads, creatorId])
            );

            const payload: CreateProjectPayload = {
                title: formData.title,
                description: formData.description || " ",
                deadline: new Date(formData.deadline).toISOString(),
                dueDate: new Date(formData.deadline).toISOString(),
                organizationId: "OR-ASK0241SCP0HTF",
                userIds: combinedUserIds, 
                projectPriority: formData.priority === 'mid' ? 'MEDIUM' : (formData.priority.toUpperCase() as 'LOW' | 'HIGH')
            };

            const response = await createProject(payload);

            if (response && response.status) {
                const generatedSlug = formData.title
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^\w-]/g, '');

                const finalProjectData = {
                    ...response.data,
                    slug: response.data?.slug || generatedSlug,
                    teamLeads: combinedUserIds, 
                    title: formData.title, 
                    projectPriority: payload.projectPriority, 
                    progress: 0, 
                    tasks: {
                        completed: 0,
                        total: 0,
                        dueSoon: 0
                    },
                };

                addProject(finalProjectData); 
                toast.success('Project created successfully!');
                setIsSuccess(true);

                setTimeout(() => {
                    router.push(`/dashboard/projects/${finalProjectData.slug}`);
                }, 1500);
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
                    <div className='relative mb-4'>
                         <CheckCircle className='h-16 w-16 text-green-600 mx-auto' />
                    </div>
                    <h2 className='text-2xl font-bold text-gray-900'>Project Created!</h2>
                    <p className='text-gray-500 mt-2 font-medium'>Redirecting to your new project...</p>
                </div>
            </div>
        );
    }

    // Helper to pass to ReviewStep so it shows the creator as a member automatically
    const previewTeamLeads = Array.from(new Set([...formData.teamLeads, realUser?.userId || '']));

    return (
        <div className='min-h-screen bg-white'>
            <Toaster position="top-right" />
            <div className='flex flex-col lg:flex-row h-full min-h-screen'>
                {/* Sidebar Navigation */}
                <div className='lg:w-1/4 p-12 bg-white  border-gray-100'>
                    <nav>
                        <ol className='space-y-0'>
                            {steps.map((step) => (
                                <li key={step.id} className='relative pb-16 last:pb-0'>
                                    {step.id < steps.length && (
                                        <div className={`absolute left-[21px] top-11 w-0.5 h-12 ${step.id < currentStep ? 'bg-blue-600' : 'bg-gray-200'}`} />
                                    )}
                                    <div className='flex items-center'>
                                        <span className={`h-11 w-11 flex items-center justify-center rounded-full font-bold transition-colors ${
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
                                    formData={formData} 
                                    users={allUsers}
                                    isLoading={usersLoading}
                                    searchQuery={searchQuery} 
                                    setSearchQuery={setSearchQuery} 
                                    handleToggleTeamLead={handleToggleTeamLead} 
                                    handleRemoveTeamLead={handleRemoveTeamLead} 
                                />
                            )}
                            {currentStep === 3 && (
                                <ReviewStep 
                                    formData={{...formData, teamLeads: previewTeamLeads}} 
                                    users={allUsers} 
                                />
                            )}
                        </div>

                        <div className='flex justify-between pt-10 border-t border-gray-100'>
                            <button 
                                onClick={() => currentStep > 1 && setCurrentStep(c => c - 1)} 
                                disabled={currentStep === 1 || isSubmitting} 
                                className={`text-sm font-bold transition-colors ${currentStep === 1 ? 'text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Previous Step
                            </button>
                            <div className='flex gap-4'>
                                <button 
                                    onClick={() => router.back()} 
                                    disabled={isSubmitting}
                                    className='px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-all'
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={currentStep < 3 ? handleNext : handleSubmit} 
                                    disabled={isSubmitting} 
                                    className='px-8 py-3 bg-black text-white font-bold rounded-2xl flex items-center gap-2 hover:bg-gray-800 transition-all active:scale-95 disabled:bg-gray-400'
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="animate-spin h-4 w-4" />
                                            <span>Launching...</span>
                                        </>
                                    ) : (
                                        <span>{currentStep < 3 ? 'Proceed to Next' : 'Launch Project'}</span>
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