'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { ArrowRight, Check, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

import ProjectDetailsStep from '@/components/project/ProjectForm/ProjectDetailsStep';
import AddMembersStep from '@/components/project/ProjectForm/AddMembersStep';
import AddApprovalLevel from '@/components/project/ProjectForm/AddApprovalLevel';
import ReviewStep from '@/components/project/ProjectForm/ReviewStep';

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
    approvalLevelType: string;
    approvalLevelGroupNames: string[];
};

// Full validation schema (for final submission)
const fullValidationSchema = Yup.object().shape({
    title: Yup.string()
        .required('Project name is required')
        .min(3, 'Project name must be at least 3 characters')
        .max(100, 'Project name must be at most 100 characters'),
    description: Yup.string().optional(),
    deadline: Yup.string().required('Deadline is required'),
    priority: Yup.string()
        .required('Priority is required')
        .oneOf(['low', 'mid', 'high']),
    teamLeads: Yup.array()
        .min(1, 'Please select at least one team lead')
        .required('Team leads are required'),
    approvalLevelId: Yup.string().required('Please select an approval level'),
});

// Step 1 validation - only project details
const step1ValidationSchema = Yup.object().shape({
    title: Yup.string()
        .required('Project name is required')
        .min(3, 'Project name must be at least 3 characters')
        .max(100, 'Project name must be at most 100 characters'),
    deadline: Yup.string().required('Deadline is required'),
    priority: Yup.string()
        .required('Priority is required')
        .oneOf(['low', 'mid', 'high']),
});

// Step 2 validation - only team leads
const step2ValidationSchema = Yup.object().shape({
    teamLeads: Yup.array()
        .min(1, 'Please select at least one team lead')
        .required('Team leads are required'),
});

// Step 3 validation - only approval level
const step3ValidationSchema = Yup.object().shape({
    approvalLevelId: Yup.string().required('Please select an approval level'),
});

const getValidationSchemaForStep = (step: number) => {
    switch(step) {
        case 1:
            return step1ValidationSchema;
        case 2:
            return step2ValidationSchema;
        case 3:
            return step3ValidationSchema;
        default:
            return fullValidationSchema;
    }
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

    const [initialFormData] = useState<FormData>({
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

    const handleNext = async (validateForm: any) => {
        const errors = await validateForm();
        
        if (Object.keys(errors).length > 0) {
            return;
        }
        
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const handleSubmit = async (formData: FormData) => {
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
        <Formik
            initialValues={initialFormData}
            validationSchema={getValidationSchemaForStep(currentStep)}
            onSubmit={async (values) => {
                if (currentStep < 4) {
                    setCurrentStep(currentStep + 1);
                } else {
                    await handleSubmit(values);
                }
            }}
            validateOnChange={true}
            validateOnBlur={true}
        >
            {({ values, setFieldValue, errors, touched, validateForm, isValid, dirty }) => (
                <Form className='min-h-screen bg-white' noValidate>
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
                                {/* Centralized Error Display */}
                                {Object.keys(errors).length > 0 && (
                                    <div className='bg-red-50 border border-red-200 rounded-xl p-4'>
                                        <div className='flex items-start gap-3'>
                                            <AlertCircle className='h-5 w-5 text-red-600 flex-shrink-0 mt-0.5' />
                                            <div>
                                                <p className='text-red-800 font-semibold text-sm'>Please fix the following errors:</p>
                                                <ul className='mt-2 space-y-1'>
                                                    {Object.entries(errors).map(([field, error]: any) => (
                                                        error && (
                                                            <li key={field} className='text-red-700 text-sm'>
                                                                • {error}
                                                            </li>
                                                        )
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className='bg-white rounded-3xl'>
                                    {currentStep === 1 && (
                                        <ProjectDetailsStep 
                                            formData={values} 
                                            handleInputChange={(e) => {
                                                const { name, value } = e.target;
                                                setFieldValue(name, value);
                                            }} 
                                        />
                                    )}
                                    {currentStep === 2 && (
                                        <AddMembersStep 
                                            formData={values} 
                                            users={allUsers} 
                                            departments={allDepartments}
                                            isLoading={usersLoading} 
                                            searchQuery={searchQuery} 
                                            setSearchQuery={setSearchQuery} 
                                            handleToggleTeamLead={(id: string) => {
                                                setFieldValue('teamLeads', values.teamLeads.includes(id)
                                                    ? values.teamLeads.filter((l) => l !== id)
                                                    : [...values.teamLeads, id]
                                                );
                                            }}
                                            handleRemoveTeamLead={(id: string) => {
                                                setFieldValue('teamLeads', values.teamLeads.filter(itemId => itemId !== id));
                                            }}
                                        />
                                    )}
                                    {currentStep === 3 && (
                                        <AddApprovalLevel
                                            formData={values}
                                            searchQuery={approvalLevelSearchQuery}
                                            setSearchQuery={setApprovalLevelSearchQuery}
                                            handleSelectApprovalLevel={(id: string, level?: { approvalLevelType: string; groupNames: string[] }) => {
                                                const isDeselecting = values.approvalLevelId === id;
                                                setFieldValue('approvalLevelId', isDeselecting ? '' : id);
                                                setFieldValue('approvalLevelType', isDeselecting ? '' : (level?.approvalLevelType || ''));
                                                setFieldValue('approvalLevelGroupNames', isDeselecting ? [] : (level?.groupNames || []));
                                            }}
                                        />
                                    )}
                                    {currentStep === 4 && (
                                        <ReviewStep 
                                            formData={{...values, teamLeads: Array.from(new Set([...values.teamLeads, realUser?.userId || '']))}} 
                                            users={allUsers} 
                                        />
                                    )}
                                </div>

                                {/* Actions */}
                                <div className='flex justify-between pt-10 border-t border-gray-100'>
                                    <button 
                                        type='button'
                                        onClick={() => currentStep > 1 && setCurrentStep(c => c - 1)} 
                                        disabled={currentStep === 1 || isSubmitting} 
                                        className={`text-sm font-bold transition-colors ${currentStep === 1 ? 'text-gray-200' : 'text-gray-400 hover:text-gray-600'}`}
                                    >
                                        Previous Step
                                    </button>
                                    <div className='flex gap-4'>
                                        <button 
                                            type='button'
                                            onClick={() => router.back()} 
                                            disabled={isSubmitting} 
                                            className='px-6 py-3 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50'
                                        >
                                            Cancel
                                        </button>
                                        <button 
                                            type='submit'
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
                </Form>
            )}
        </Formik>
    );
}