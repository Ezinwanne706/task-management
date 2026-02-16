'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, Check, CheckCircle, Loader2 } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast'; // Added toast import
import ProjectDetailsStep from './ProjectDetailsStep';
import AddMembersStep from './AddMembersStep';
import ReviewStep from './ReviewStep';

export default function CreateProject() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState({
        projectName: '',
        description: '',
        deadline: '',
        priority: '',
        teamLeads: [] as string[],
    });

    const steps = [
        { id: 1, title: 'Project Information' },
        { id: 2, title: 'Add Members' },
        { id: 3, title: 'Review & Confirm' },
    ];

    const handleNext = () => {
        if (currentStep === 1) {
            // Replaced alert with toast.error
            if (!formData.projectName || !formData.deadline || !formData.priority) {
                toast.error('Please fill in all required fields: Project Name, Deadline, and Priority.');
                return;
            }
        } else if (currentStep === 2) {
            // Replaced alert with toast.error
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

    const handleInputChange = (e: any) => {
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

    const handleSubmit = async () => {
        setIsSubmitting(true);
        console.log('Form submitted:', formData);
        
        
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSuccess(true);
            toast.success('Project created successfully!'); 
            setTimeout(() => {
                router.push('/dashboard/project/project');
            }, 1500);
        }, 1000);
    };

    if (isSuccess) {
        return (
            <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
                <Toaster position="top-center" /> {/* Keep toaster on success screen */}
                <div className='bg-white p-8 rounded-lg shadow-lg text-center max-w-md w-full'>
                    <div className='mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4'>
                        <CheckCircle className='h-10 w-10 text-green-600' />
                    </div>
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>Project Created!</h2>
                    <p className='text-gray-500'>Your project has been successfully set up!</p>
                </div>
            </div>
        );
    }

    return (
        <div className='min-h-screen bg-gray-50'>
            {/* Added Toaster component here */}
            <Toaster position="top-right" reverseOrder={false} /> 
            
            <div className='flex flex-col lg:flex-row h-full'>
                {/* Sidebar Navigation */}
                <div className='lg:w-1/4 p-6'>
                    <nav aria-label='Progress'>
                        <ol className='space-y-4'>
                            {steps.map((step, stepIdx) => (
                                <li key={step.title} className='flex items-start'>
                                    <div className='flex-shrink-0 relative'>
                                        {step.id < currentStep ? (
                                            <div className='flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600'>
                                                <Check className='h-5 w-5 text-white' />
                                            </div>
                                        ) : step.id === currentStep ? (
                                            <div className='flex h-8 w-8 items-center justify-center rounded-full border-2 border-indigo-600 bg-white'>
                                                <span className='text-sm font-medium text-indigo-600'>{step.id}</span>
                                            </div>
                                        ) : (
                                            <div className='flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-300 bg-white'>
                                                <span className='text-sm font-medium text-gray-500'>{step.id}</span>
                                            </div>
                                        )}
                                        {stepIdx < steps.length - 1 && (
                                            <div className='absolute top-8 left-4 w-px h-8 border-l-2 border-dotted border-gray-300'></div>
                                        )}
                                    </div>
                                    <div className='ml-4 min-w-0 flex-1'>
                                        <p className={`text-sm font-medium ${step.id <= currentStep ? 'text-indigo-600' : 'text-gray-500'}`}>
                                            {step.title}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </nav>
                </div>

                {/* Form Content */}
                <div className='flex-1 p-6'>
                    <div className='space-y-6'>
                        {currentStep === 1 && (
                            <ProjectDetailsStep 
                                formData={formData} 
                                handleInputChange={handleInputChange} 
                            />
                        )}
                        {currentStep === 2 && (
                            <AddMembersStep
                                formData={formData}
                                searchQuery={searchQuery}
                                setSearchQuery={setSearchQuery}
                                handleToggleTeamLead={handleToggleTeamLead}
                                handleRemoveTeamLead={handleToggleTeamLead}
                            />
                        )}
                        {currentStep === 3 && <ReviewStep formData={formData} />}

                        {/* Navigation Buttons */}
                        <div className='flex justify-between pt-6 border-t border-gray-200'>
                            <button
                                type='button'
                                onClick={handlePrev}
                                disabled={currentStep === 1 || isSubmitting}
                                className='rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed'
                            >
                                Previous
                            </button>
                            <div className='flex space-x-2'>
                                <button
                                    type='button'
                                    onClick={() => router.back()}
                                    disabled={isSubmitting}
                                    className='rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50'
                                >
                                    Cancel
                                </button>
                                {currentStep < 3 ? (
                                    <button
                                        type='button'
                                        onClick={handleNext}
                                        className='inline-flex items-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800'
                                    >
                                        Proceed
                                        <ChevronRight className='ml-2 h-4 w-4' />
                                    </button>
                                ) : (
                                    <button
                                        type='button'
                                        onClick={handleSubmit}
                                        disabled={isSubmitting}
                                        className='inline-flex items-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800 disabled:opacity-70 disabled:cursor-not-allowed'
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Creating...
                                            </>
                                        ) : (
                                            'Submit Project'
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}