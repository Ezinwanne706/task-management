'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Check, CheckCircle, Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import ProjectDetailsStep from './ProjectDetailsStep';
import AddMembersStep from './AddMembersStep';
import ReviewStep from './ReviewStep';
import { useProjects } from '@/context/ProjectContext';
import { createProject } from '@/actions/projects/createProject';

type FormData = {
    title: string; // FIX: Changed from projectName
    description: string;
    deadline: string;
    priority: 'low' | 'mid' | 'high';
    teamLeads: string[];
};

export default function CreateProject() {
    const router = useRouter();
    const { addProject } = useProjects();
    const [currentStep, setCurrentStep] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState<FormData>({
        title: '', // FIX: Changed from projectName
        description: '',
        deadline: '',
        priority: 'low',
        teamLeads: [],
    });

    const steps = [
        { id: 1, title: 'Project Information' },
        { id: 2, title: 'Add Members' },
        { id: 3, title: 'Review & Confirm' },
    ];

    const handleNext = () => {
        if (currentStep === 1) {
            // FIX: Validation now checks 'title'
            if (!formData.title.trim() || !formData.deadline || !formData.priority) {
                toast.error('Please fill in all required fields.');
                return;
            }
        } else if (currentStep === 2) {
            if (formData.teamLeads.length === 0) {
                toast.error('Please select at least one team lead.');
                return;
            }
        }
        if (currentStep < 3) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handlePrev = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleToggleTeamLead = (email: string) => {
        setFormData((prev) => ({
            ...prev,
            teamLeads: prev.teamLeads.includes(email)
                ? prev.teamLeads.filter((l) => l !== email)
                : [...prev.teamLeads, email],
        }));
    };

    const handleRemoveTeamLead = (email: string) => {
        setFormData((prev) => ({
            ...prev,
            teamLeads: prev.teamLeads.filter(e => e !== email)
        }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        
        try {
            const payload = {
                title: formData.title, // Using title
                description: formData.description || "No description provided",
                deadline: new Date(formData.deadline).toISOString(),
                dueDate: new Date(formData.deadline).toISOString(), 
                organizationId: "OR-ASK0241SCP0HTF", 
                userIds: [], 
            };

            const response = await createProject(payload as any);

            if (response && response.status) {
                // Pass the formatted response data (which contains the real ID) to context
                addProject(response.data); 
                
                toast.success(response.message || 'Project created successfully!');
                setIsSuccess(true);
                
                const projectSlug = response.data?.slug || 
                    formData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
                
                setTimeout(() => {
                    router.push(`/dashboard/projects/${projectSlug}`);
                }, 1500);
            } else {
                toast.error(response?.message || 'Failed to create project');
            }
        } catch (error: any) {
            console.error("Submission Error:", error);
            toast.error(error.message || 'An unexpected error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return (
            <div className='min-h-screen bg-white flex items-center justify-center'>
                <Toaster position="top-center" />
                <div className='text-center max-w-md w-full'>
                    <div className='mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4'>
                        <CheckCircle className='h-10 w-10 text-green-600' />
                    </div>
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>Project Created!</h2>
                    <p className='text-gray-500'>Redirecting you to your new workspace...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-white'>
            <Toaster position="top-right" reverseOrder={false} />
            
            <div className='flex flex-col lg:flex-row h-full min-h-screen'>
                {/* SIDEBAR NAVIGATION - Border-r kept as requested */}
                <div className='lg:w-1/4 p-12 bg-white border-r border-gray-100'>
                    <nav aria-label='Progress'>
                        <ol className='space-y-0'>
                            {steps.map((step, stepIdx) => (
                                <li key={step.id} className='relative pb-16 last:pb-0'>
                                    {stepIdx !== steps.length - 1 && (
                                        <div className="absolute left-[1.375rem] top-12 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                    )}
                                    <div className='group relative flex items-center'>
                                        <span className='flex h-11 items-center'>
                                            <span className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full text-base font-bold transition-all duration-200 ${
                                                step.id === currentStep ? 'bg-[#3b82f6] text-white' : step.id < currentStep ? 'bg-[#3b82f6] text-white' : 'bg-[#4b5563] text-white'
                                            }`}>
                                                {step.id < currentStep ? <Check className='h-6 w-6' /> : <span>{step.id}</span>}
                                            </span>
                                        </span>
                                        <span className='ml-5 flex min-w-0 flex-col'>
                                            <span className={`text-sm font-bold tracking-tight ${step.id === currentStep ? 'text-[#3b82f6]' : 'text-[#4b5563]'}`}>
                                                {step.title}
                                            </span>
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </nav>
                </div>

                {/* FORM CONTENT */}
                <div className='flex-1 p-12 bg-white overflow-y-auto'>
                    <div className='max-w-3xl mx-auto'>
                        <div className='space-y-8'>
                            {currentStep === 1 && <ProjectDetailsStep formData={formData} handleInputChange={handleInputChange} />}
                            {currentStep === 2 && <AddMembersStep formData={formData} searchQuery={searchQuery} setSearchQuery={setSearchQuery} handleToggleTeamLead={handleToggleTeamLead} handleRemoveTeamLead={handleRemoveTeamLead} />}
                            {currentStep === 3 && <ReviewStep formData={formData} />}

                            {/* ACTIONS */}
                            <div className='flex justify-between pt-10 border-t border-gray-100'>
                                <button type='button' onClick={handlePrev} disabled={currentStep === 1 || isSubmitting} className='px-6 py-2 text-sm font-bold text-gray-500 hover:text-gray-700 disabled:opacity-30 transition-opacity'>
                                    Previous
                                </button>
                                <div className='flex gap-3'>
                                    <button type='button' onClick={() => router.back()} className='px-6 py-2 text-sm font-bold text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors'>
                                        Cancel
                                    </button>
                                    <button type='button' onClick={currentStep < 3 ? handleNext : handleSubmit} disabled={isSubmitting} className='px-8 py-2 bg-black text-white rounded-xl font-bold text-sm hover:bg-gray-800 flex items-center gap-2 active:scale-95 transition-all disabled:bg-gray-400'>
                                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : currentStep < 3 ? (<>Proceed <ChevronRight className='h-4 w-4' /></>) : ('Submit Project')}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}