'use client';

import { useState, useEffect, useRef } from 'react';
import {
    ChevronDown,
    MessageSquare,
    Bell,
    MoreHorizontal,
    Calendar,
    User2,
    Flag,
    Pencil,
    Trash2,
    X,
    Loader2,
    AlertTriangle,
    CheckCircle2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Project, useProjects } from '@/context/ProjectContext';
import { useToast } from '@/components/ui/toast';
import { editProject } from '@/actions/projects/editProjects';
import { deleteProject } from '@/actions/projects/deleteProject';
import { getOneUserAction } from '@/actions/users/getOneUser';
import { getTasksAction } from '@/actions/tasks/getAllTask';
import ProjectDetailsStep from '../ProjectForm/ProjectDetailsStep';

interface ProjectHeaderProps {
    project: Project;
}

interface DeleteProjectResponse {
    success?: boolean;
    status?: boolean;
    message?: string;
    error?: string;
}

// Helper to match the slug generation in ProjectContext
const slugify = (text: string) => 
    text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-');

export default function ProjectHeader({ project }: ProjectHeaderProps) {
    const router = useRouter();
    const { showToast } = useToast();
    const { updateProject, removeProject } = useProjects();

    const [isOpen, setIsOpen] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showWarningModal, setShowWarningModal] = useState(false);

    const [editFormData, setEditFormData] = useState({
        title: project.title || '',
        description: project.description || '',
        deadline: project.deadline
            ? new Date(project.deadline).toISOString().split('T')[0]
            : '',
    });

    const [animatedProgress, setAnimatedProgress] = useState(0);
    const [creatorName, setCreatorName] = useState('Loading...');
    const menuRef = useRef<HTMLDivElement>(null);

    // These now come from ProjectContext's aggregation, which already
    // excludes isDeleted tasks and uses isCompleted === true for "completed".
    const totalTasks = project.tasks?.total || 0;
    const completedTasks = project.tasks?.completed || 0;
    const ongoingTasksCount = totalTasks - completedTasks;
    const tasksDueSoon = project.tasks?.dueSoon || 0;

    useEffect(() => {
        setEditFormData({
            title: project.title || '',
            description: project.description || '',
            deadline: project.deadline
                ? new Date(project.deadline).toISOString().split('T')[0]
                : '',
        });
        setAnimatedProgress(project.progress || 0);
    }, [project]);

    useEffect(() => {
        const fetchCreator = async () => {
            if (!project.createdBy) return setCreatorName('System');
            const res = await getOneUserAction(project.createdBy);
            if (res.success && res.data) {
                setCreatorName(`${res.data.firstName} ${res.data.lastName}`);
            } else {
                setCreatorName('Unknown');
            }
        };
        fetchCreator();
    }, [project.createdBy]);

    const initiateDelete = async () => {
        setIsMenuOpen(false);
        setIsVerifying(true);
        try {
            const res = await getTasksAction({ projectId: project.id });
            if (res.success && res.data) {
                // Exclude soft-deleted tasks before checking for in-progress work
                const activeTasks = res.data.filter((task: any) => task.isDeleted !== true);
                const hasInProgress = activeTasks.some(
                    (task: any) => task.taskStatus === 'IN_PROGRESS',
                );
                if (hasInProgress) {
                    setShowWarningModal(true);
                } else {
                    setShowDeleteModal(true);
                }
            } else {
                if (ongoingTasksCount > 0) setShowWarningModal(true);
                else setShowDeleteModal(true);
            }
        } catch (error) {
            showToast('Failed to verify task statuses', 'error');
        } finally {
            setIsVerifying(false);
        }
    };

    const confirmDelete = async () => {
        try {
            const res = (await deleteProject(project.id)) as DeleteProjectResponse;
            const isSuccess = res?.status === true || res?.success === true;

            if (isSuccess) {
                showToast('Project deleted successfully', 'success');
                removeProject(project.id);
                setShowDeleteModal(false);
                router.push('/dashboard/projects');
                router.refresh();
            } else {
                showToast(res?.message || res?.error || 'Delete failed', 'error');
            }
        } catch (error) {
            console.error('Delete error:', error);
            showToast('An unexpected error occurred', 'error');
        }
    };

    const handleSaveEdit = async () => {
        setIsSaving(true);
        try {
            const formattedDate = new Date(editFormData.deadline).toISOString();
            const res = await editProject(project.id, {
                title: editFormData.title,
                description: editFormData.description.trim() || ' ',
                deadline: formattedDate,
                dueDate: formattedDate,
            });

            if (res) {
                const updatedData = res.data || res;
                
                // Calculate new slug
                const idSuffix = project.id.split('-').pop()?.toLowerCase();
                const newSlug = `${slugify(editFormData.title)}-${idSuffix}`;
                
                // Update local context with new data and new slug
                updateProject(project.id, { ...updatedData, slug: newSlug });
                
                setIsEditing(false);
                showToast('Project updated successfully', 'success');
                
                // Update browser URL to reflect the new slug
                router.replace(`/dashboard/projects/${newSlug}`, { scroll: false });
                router.refresh();
            }
        } catch (error) {
            showToast('Update failed', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <header className='p-6 sm:p-10 bg-white border-b border-gray-100 relative'>
            <div className='flex justify-between items-start mb-10'>
                <div className='flex items-center gap-4'>
                    <div className='bg-[#4F46E5] p-2 rounded-xl text-white font-bold text-xl w-14 h-14 flex items-center justify-center shadow-md'>
                        {(project.title || 'P').charAt(0).toUpperCase()}
                    </div>
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className='flex items-center gap-2 outline-none group text-left'
                    >
                        <h1 className='text-3xl font-extrabold text-[#101828]'>
                            {project.title}
                        </h1>
                        <ChevronDown
                            className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                            size={28}
                        />
                    </button>
                </div>

                <div className='flex items-center gap-4'>
                    <button className='p-3 text-gray-400 hover:bg-gray-50 rounded-2xl transition-all relative'>
                        {isVerifying && (
                            <Loader2
                                className='absolute inset-0 m-auto animate-spin text-blue-600'
                                size={20}
                            />
                        )}
                        <MessageSquare
                            size={24}
                            className={isVerifying ? 'opacity-20' : ''}
                        />
                    </button>
                    <button className='p-3 text-gray-400 hover:bg-gray-50 rounded-2xl relative transition-all'>
                        <Bell size={24} />
                        <span className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white font-bold'>
                            {tasksDueSoon}
                        </span>
                    </button>
                    <div
                        className='relative'
                        ref={menuRef}
                    >
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className='p-3 text-gray-500 hover:bg-gray-50 rounded-2xl transition-all'
                        >
                            <MoreHorizontal size={24} />
                        </button>
                        {isMenuOpen && (
                            <div className='absolute right-0 mt-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 py-2'>
                                <button
                                    onClick={() => {
                                        setIsEditing(true);
                                        setIsMenuOpen(false);
                                    }}
                                    className='w-full flex items-center gap-3 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 text-left transition-colors'
                                >
                                    <Pencil size={18} /> Edit Project
                                </button>
                                <button
                                    onClick={initiateDelete}
                                    disabled={isVerifying}
                                    className='w-full flex items-center gap-3 px-5 py-3 text-sm font-bold text-red-600 hover:bg-red-50 text-left transition-colors'
                                >
                                    {isVerifying ? (
                                        <Loader2
                                            size={18}
                                            className='animate-spin'
                                        />
                                    ) : (
                                        <Trash2 size={18} />
                                    )}{' '}
                                    Delete Project
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div
                className={`transition-all duration-500 overflow-hidden ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <h3 className='text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4'>
                    Details
                </h3>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12'>
                    <DetailItem
                        label='Status'
                        value='In Progress'
                        type='status'
                        icon={
                            <CheckCircle2
                                size={20}
                                className='text-[#EAAA08]'
                            />
                        }
                        bg='bg-[#FEF9C3]'
                    />
                    <DetailItem
                        label='Deadline'
                        value={
                            project.deadline
                                ? new Date(project.deadline).toLocaleDateString('en-GB', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                    })
                                : 'N/A'
                        }
                        icon={
                            <Calendar
                                size={20}
                                className='text-[#7C3AED]'
                            />
                        }
                        bg='bg-[#F5F3FF]'
                    />
                    <DetailItem
                        label='Priority'
                        value={project.projectPriority || 'High'}
                        type='priority'
                        icon={
                            <AlertTriangle
                                size={20}
                                className='text-gray-500'
                            />
                        }
                        bg='bg-gray-50'
                    />
                    <DetailItem
                        label='Created By'
                        value={creatorName}
                        icon={
                            <User2
                                size={20}
                                className='text-[#E11D48]'
                            />
                        }
                        bg='bg-[#FFF1F2]'
                    />
                </div>

                <h3 className='text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4'>
                    Description
                </h3>
                <p className='text-[15px] text-gray-600 leading-relaxed max-w-5xl mb-12'>
                    {project.description}
                </p>

                <div className='mb-12'>
                    <div className='flex justify-between items-end mb-4'>
                        <h3 className='text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]'>
                            Progress{' '}
                            <span className='text-red-500 ml-1'>
                                ({completedTasks}/{totalTasks})
                            </span>
                        </h3>
                        <span className='text-lg font-bold text-red-500'>
                            {project.progress || 0}%
                        </span>
                    </div>
                    <div className='w-full h-2.5 bg-gray-100 rounded-full overflow-hidden'>
                        <div
                            className='h-full bg-[#D92D20] transition-all duration-1000'
                            style={{
                                width: `${animatedProgress}%`,
                                backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)`,
                                backgroundSize: '12px 12px',
                            }}
                        />
                    </div>
                </div>

                <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
                    <StatCard
                        label='Completed Tasks'
                        value={completedTasks}
                    />
                    <StatCard
                        label='Ongoing Tasks'
                        value={ongoingTasksCount}
                    />
                    <StatCard
                        label='Due Soon'
                        value={tasksDueSoon}
                    />
                </div>
            </div>

            {showWarningModal && (
                <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4'>
                    <div className='bg-white rounded-[40px] p-10 max-w-md w-full text-center shadow-2xl'>
                        <div className='w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6'>
                            <AlertTriangle size={40} />
                        </div>
                        <h3 className='text-2xl font-bold text-gray-900 mb-3'>
                            Deletion Blocked
                        </h3>
                        <p className='text-sm text-gray-500 leading-relaxed mb-8'>
                            You cannot delete{' '}
                            <span className='font-bold text-gray-900'>"{project.title}"</span>{' '}
                            while tasks are currently{' '}
                            <span className='text-[#B54708] font-bold underline'>
                                In Progress
                            </span>
                            .
                        </p>
                        <button
                            onClick={() => setShowWarningModal(false)}
                            className='w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all'
                        >
                            Back to Project
                        </button>
                    </div>
                </div>
            )}

            {showDeleteModal && (
                <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4'>
                    <div className='bg-white rounded-[40px] p-10 max-w-md w-full text-center shadow-2xl'>
                        <div className='w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6'>
                            <Trash2 size={40} />
                        </div>
                        <h3 className='text-2xl font-bold text-gray-900 mb-3'>
                            Delete Project?
                        </h3>
                        <p className='text-sm text-gray-500 leading-relaxed mb-8'>
                            This action is permanent. All history for{' '}
                            <span className='font-bold'>"{project.title}"</span> will be lost
                            forever.
                        </p>
                        <div className='flex gap-4'>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className='flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className='flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200'
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT MODAL */}
            {isEditing && (
                <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4'>
                    <div className='bg-white rounded-[40px] p-10 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto'>
                        <button
                            onClick={() => setIsEditing(false)}
                            className='absolute top-8 right-8 text-gray-400 hover:text-gray-900'
                        >
                            <X size={24} />
                        </button>
                        <h2 className='text-3xl font-extrabold text-gray-900 mb-10'>
                            Edit Project
                        </h2>
                        <ProjectDetailsStep
                            formData={editFormData}
                            handleInputChange={(e: any) =>
                                setEditFormData((prev) => ({
                                    ...prev,
                                    [e.target.name]: e.target.value,
                                }))
                            }
                        />
                        <div className='mt-12 flex gap-4'>
                            <button
                                onClick={() => setIsEditing(false)}
                                className='flex-1 py-4 bg-gray-100 rounded-2xl font-bold'
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveEdit}
                                disabled={isSaving}
                                className='flex-1 py-4 bg-[#4F46E5] text-white rounded-2xl font-bold flex items-center justify-center'
                            >
                                {isSaving ? (
                                    <Loader2
                                        className='animate-spin'
                                        size={20}
                                    />
                                ) : (
                                    'Update Project'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <div className='flex items-center justify-between p-6 bg-[#F9FAFB] border border-[#EAECF0] rounded-[24px]'>
            <div className='flex items-center gap-4'>
                <div className='w-10 h-10  flex items-center justify-center'>
                    <CheckCircle2
                        size={30}
                        className='text-[#EAAA08]'
                    />
                </div>
                <span className='text-[16px] font-bold text-[#344054]'>{label}</span>
            </div>
            <span className='text-3xl font-black text-[#101828]'>
                {String(value).padStart(2, '0')}
            </span>
        </div>
    );
}

function DetailItem({ label, value, type, icon, bg }: any) {
    const getPriorityBadgeStyles = (priority: string) => {
        const p = String(priority).toUpperCase();
        switch (p) {
            case 'HIGH':
                return 'bg-red-50 text-red-600 border-red-100';
            case 'MEDIUM':
            case 'MID':
                return 'bg-orange-50 text-orange-500 border-orange-100';
            case 'LOW':
                return 'bg-green-50 text-green-600 border-green-100';
            default:
                return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    return (
        <div className='flex items-center gap-4'>
            <div
                className={`w-12 h-12 flex items-center justify-center ${bg} rounded-2xl`}
            >
                {icon}
            </div>
            <div>
                <p className='text-[10px] text-gray-400 font-black uppercase tracking-[0.1em] mb-1'>
                    {label}
                </p>
                {type === 'status' ? (
                    <span className='text-[12px] font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100'>
                        {value}
                    </span>
                ) : type === 'priority' ? (
                    <span
                        className={`text-[12px] font-bold flex items-center gap-1.5 px-4 py-1 rounded-full border ${getPriorityBadgeStyles(value)}`}
                    >
                        <Flag
                            size={12}
                            fill='currentColor'
                        />{' '}
                        {value}
                    </span>
                ) : (
                    <p className='text-[15px] font-extrabold text-[#101828]'>{value}</p>
                )}
            </div>
        </div>
    );
}

// 'use client';

// import { useState, useEffect, useRef } from 'react';
// import {
//     ChevronDown,
//     MessageSquare,
//     Bell,
//     MoreHorizontal,
//     Calendar,
//     User2,
//     Flag,
//     Pencil,
//     Trash2,
//     X,
//     Loader2,
//     AlertTriangle,
//     CheckCircle2,
// } from 'lucide-react';
// import { useRouter } from 'next/navigation';
// import { Project, useProjects } from '@/context/ProjectContext';
// import { useToast } from '@/components/ui/toast';
// import { editProject } from '@/actions/projects/editProjects';
// import { deleteProject } from '@/actions/projects/deleteProject';
// import { getUsersAction, User } from '@/actions/users/getAllUsers';
// import { getTasksAction } from '@/actions/tasks/getAllTask';
// import ProjectDetailsStep from '../ProjectForm/ProjectDetailsStep';

// interface ProjectHeaderProps {
//     project: Project;
// }

// interface DeleteProjectResponse {
//     success?: boolean;
//     status?: boolean;
//     message?: string;
//     error?: string;
// }

// // Helper to match the slug generation in ProjectContext
// const slugify = (text: string) => 
//     text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-');

// export default function ProjectHeader({ project }: ProjectHeaderProps) {
//     const router = useRouter();
//     const { showToast } = useToast();
//     const { updateProject, removeProject } = useProjects();

//     const [isOpen, setIsOpen] = useState(true);
//     const [isMenuOpen, setIsMenuOpen] = useState(false);
//     const [isEditing, setIsEditing] = useState(false);
//     const [isSaving, setIsSaving] = useState(false);
//     const [isVerifying, setIsVerifying] = useState(false);

//     const [showDeleteModal, setShowDeleteModal] = useState(false);
//     const [showWarningModal, setShowWarningModal] = useState(false);

//     const [editFormData, setEditFormData] = useState({
//         title: project.title || '',
//         description: project.description || '',
//         deadline: project.deadline
//             ? new Date(project.deadline).toISOString().split('T')[0]
//             : '',
//     });

//     const [animatedProgress, setAnimatedProgress] = useState(0);
//     const [creatorName, setCreatorName] = useState('Loading...');
//     const menuRef = useRef<HTMLDivElement>(null);

//     const totalTasks = project.tasks?.total || 0;
//     const completedTasks = project.tasks?.completed || 0;
//     const ongoingTasksCount = totalTasks - completedTasks;
//     const tasksDueSoon = project.tasks?.dueSoon || 0;

//     useEffect(() => {
//         setEditFormData({
//             title: project.title || '',
//             description: project.description || '',
//             deadline: project.deadline
//                 ? new Date(project.deadline).toISOString().split('T')[0]
//                 : '',
//         });
//         setAnimatedProgress(project.progress || 0);
//     }, [project]);

//     useEffect(() => {
//         const fetchCreator = async () => {
//             if (!project.createdBy) return setCreatorName('System');
//             const res = await getUsersAction({ pageSize: 100 });
//             if (res.success) {
//                 const match = res.data.find((u: User) => u.id === project.createdBy);
//                 if (match) setCreatorName(`${match.firstName} ${match.lastName}`);
//             }
//         };
//         fetchCreator();
//     }, [project.createdBy]);

//     const initiateDelete = async () => {
//         setIsMenuOpen(false);
//         setIsVerifying(true);
//         try {
//             const res = await getTasksAction({ projectId: project.id });
//             if (res.success && res.data) {
//                 const hasInProgress = res.data.some(
//                     (task: any) => task.taskStatus === 'IN_PROGRESS',
//                 );
//                 if (hasInProgress) {
//                     setShowWarningModal(true);
//                 } else {
//                     setShowDeleteModal(true);
//                 }
//             } else {
//                 if (ongoingTasksCount > 0) setShowWarningModal(true);
//                 else setShowDeleteModal(true);
//             }
//         } catch (error) {
//             showToast('Failed to verify task statuses', 'error');
//         } finally {
//             setIsVerifying(false);
//         }
//     };

//     const confirmDelete = async () => {
//         try {
//             const res = (await deleteProject(project.id)) as DeleteProjectResponse;
//             const isSuccess = res?.status === true || res?.success === true;

//             if (isSuccess) {
//                 showToast('Project deleted successfully', 'success');
//                 removeProject(project.id);
//                 setShowDeleteModal(false);
//                 router.push('/dashboard/projects');
//                 router.refresh();
//             } else {
//                 showToast(res?.message || res?.error || 'Delete failed', 'error');
//             }
//         } catch (error) {
//             console.error('Delete error:', error);
//             showToast('An unexpected error occurred', 'error');
//         }
//     };

//     const handleSaveEdit = async () => {
//         setIsSaving(true);
//         try {
//             const formattedDate = new Date(editFormData.deadline).toISOString();
//             const res = await editProject(project.id, {
//                 title: editFormData.title,
//                 description: editFormData.description.trim() || ' ',
//                 deadline: formattedDate,
//                 dueDate: formattedDate,
//             });

//             if (res) {
//                 const updatedData = res.data || res;
                
//                 // Calculate new slug
//                 const idSuffix = project.id.split('-').pop()?.toLowerCase();
//                 const newSlug = `${slugify(editFormData.title)}-${idSuffix}`;
                
//                 // Update local context with new data and new slug
//                 updateProject(project.id, { ...updatedData, slug: newSlug });
                
//                 setIsEditing(false);
//                 showToast('Project updated successfully', 'success');
                
//                 // Update browser URL to reflect the new slug
//                 router.replace(`/dashboard/projects/${newSlug}`, { scroll: false });
//                 router.refresh();
//             }
//         } catch (error) {
//             showToast('Update failed', 'error');
//         } finally {
//             setIsSaving(false);
//         }
//     };

//     return (
//         <header className='p-6 sm:p-10 bg-white border-b border-gray-100 relative'>
//             <div className='flex justify-between items-start mb-10'>
//                 <div className='flex items-center gap-4'>
//                     <div className='bg-[#4F46E5] p-2 rounded-xl text-white font-bold text-xl w-14 h-14 flex items-center justify-center shadow-md'>
//                         {(project.title || 'P').charAt(0).toUpperCase()}
//                     </div>
//                     <button
//                         onClick={() => setIsOpen(!isOpen)}
//                         className='flex items-center gap-2 outline-none group text-left'
//                     >
//                         <h1 className='text-3xl font-extrabold text-[#101828]'>
//                             {project.title}
//                         </h1>
//                         <ChevronDown
//                             className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
//                             size={28}
//                         />
//                     </button>
//                 </div>

//                 <div className='flex items-center gap-4'>
//                     <button className='p-3 text-gray-400 hover:bg-gray-50 rounded-2xl transition-all relative'>
//                         {isVerifying && (
//                             <Loader2
//                                 className='absolute inset-0 m-auto animate-spin text-blue-600'
//                                 size={20}
//                             />
//                         )}
//                         <MessageSquare
//                             size={24}
//                             className={isVerifying ? 'opacity-20' : ''}
//                         />
//                     </button>
//                     <button className='p-3 text-gray-400 hover:bg-gray-50 rounded-2xl relative transition-all'>
//                         <Bell size={24} />
//                         <span className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white font-bold'>
//                             {tasksDueSoon}
//                         </span>
//                     </button>
//                     <div
//                         className='relative'
//                         ref={menuRef}
//                     >
//                         <button
//                             onClick={() => setIsMenuOpen(!isMenuOpen)}
//                             className='p-3 text-gray-500 hover:bg-gray-50 rounded-2xl transition-all'
//                         >
//                             <MoreHorizontal size={24} />
//                         </button>
//                         {isMenuOpen && (
//                             <div className='absolute right-0 mt-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 py-2'>
//                                 <button
//                                     onClick={() => {
//                                         setIsEditing(true);
//                                         setIsMenuOpen(false);
//                                     }}
//                                     className='w-full flex items-center gap-3 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 text-left transition-colors'
//                                 >
//                                     <Pencil size={18} /> Edit Project
//                                 </button>
//                                 <button
//                                     onClick={initiateDelete}
//                                     disabled={isVerifying}
//                                     className='w-full flex items-center gap-3 px-5 py-3 text-sm font-bold text-red-600 hover:bg-red-50 text-left transition-colors'
//                                 >
//                                     {isVerifying ? (
//                                         <Loader2
//                                             size={18}
//                                             className='animate-spin'
//                                         />
//                                     ) : (
//                                         <Trash2 size={18} />
//                                     )}{' '}
//                                     Delete Project
//                                 </button>
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </div>

//             <div
//                 className={`transition-all duration-500 overflow-hidden ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
//             >
//                 <h3 className='text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4'>
//                     Details
//                 </h3>
//                 <div className='grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12'>
//                     <DetailItem
//                         label='Status'
//                         value='In Progress'
//                         type='status'
//                         icon={
//                             <CheckCircle2
//                                 size={20}
//                                 className='text-[#EAAA08]'
//                             />
//                         }
//                         bg='bg-[#FEF9C3]'
//                     />
//                     <DetailItem
//                         label='Deadline'
//                         value={
//                             project.deadline
//                                 ? new Date(project.deadline).toLocaleDateString('en-GB', {
//                                         day: '2-digit',
//                                         month: 'short',
//                                         year: 'numeric',
//                                     })
//                                 : 'N/A'
//                         }
//                         icon={
//                             <Calendar
//                                 size={20}
//                                 className='text-[#7C3AED]'
//                             />
//                         }
//                         bg='bg-[#F5F3FF]'
//                     />
//                     <DetailItem
//                         label='Priority'
//                         value={project.projectPriority || 'High'}
//                         type='priority'
//                         icon={
//                             <AlertTriangle
//                                 size={20}
//                                 className='text-gray-500'
//                             />
//                         }
//                         bg='bg-gray-50'
//                     />
//                     <DetailItem
//                         label='Created By'
//                         value={creatorName}
//                         icon={
//                             <User2
//                                 size={20}
//                                 className='text-[#E11D48]'
//                             />
//                         }
//                         bg='bg-[#FFF1F2]'
//                     />
//                 </div>

//                 <h3 className='text-[11px] font-black text-gray-400 uppercase tracking-[0.15em] mb-4'>
//                     Description
//                 </h3>
//                 <p className='text-[15px] text-gray-600 leading-relaxed max-w-5xl mb-12'>
//                     {project.description}
//                 </p>

//                 <div className='mb-12'>
//                     <div className='flex justify-between items-end mb-4'>
//                         <h3 className='text-[11px] font-black text-gray-400 uppercase tracking-[0.15em]'>
//                             Progress{' '}
//                             <span className='text-red-500 ml-1'>
//                                 ({completedTasks}/{totalTasks})
//                             </span>
//                         </h3>
//                         <span className='text-lg font-bold text-red-500'>
//                             {project.progress || 0}%
//                         </span>
//                     </div>
//                     <div className='w-full h-2.5 bg-gray-100 rounded-full overflow-hidden'>
//                         <div
//                             className='h-full bg-[#D92D20] transition-all duration-1000'
//                             style={{
//                                 width: `${animatedProgress}%`,
//                                 backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)`,
//                                 backgroundSize: '12px 12px',
//                             }}
//                         />
//                     </div>
//                 </div>

//                 <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
//                     <StatCard
//                         label='Completed Tasks'
//                         value={completedTasks}
//                     />
//                     <StatCard
//                         label='Ongoing Tasks'
//                         value={ongoingTasksCount}
//                     />
//                     <StatCard
//                         label='Due Soon'
//                         value={tasksDueSoon}
//                     />
//                 </div>
//             </div>

//             {showWarningModal && (
//                 <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4'>
//                     <div className='bg-white rounded-[40px] p-10 max-w-md w-full text-center shadow-2xl'>
//                         <div className='w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6'>
//                             <AlertTriangle size={40} />
//                         </div>
//                         <h3 className='text-2xl font-bold text-gray-900 mb-3'>
//                             Deletion Blocked
//                         </h3>
//                         <p className='text-sm text-gray-500 leading-relaxed mb-8'>
//                             You cannot delete{' '}
//                             <span className='font-bold text-gray-900'>"{project.title}"</span>{' '}
//                             while tasks are currently{' '}
//                             <span className='text-[#B54708] font-bold underline'>
//                                 In Progress
//                             </span>
//                             .
//                         </p>
//                         <button
//                             onClick={() => setShowWarningModal(false)}
//                             className='w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all'
//                         >
//                             Back to Project
//                         </button>
//                     </div>
//                 </div>
//             )}

//             {showDeleteModal && (
//                 <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4'>
//                     <div className='bg-white rounded-[40px] p-10 max-w-md w-full text-center shadow-2xl'>
//                         <div className='w-20 h-20 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6'>
//                             <Trash2 size={40} />
//                         </div>
//                         <h3 className='text-2xl font-bold text-gray-900 mb-3'>
//                             Delete Project?
//                         </h3>
//                         <p className='text-sm text-gray-500 leading-relaxed mb-8'>
//                             This action is permanent. All history for{' '}
//                             <span className='font-bold'>"{project.title}"</span> will be lost
//                             forever.
//                         </p>
//                         <div className='flex gap-4'>
//                             <button
//                                 onClick={() => setShowDeleteModal(false)}
//                                 className='flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all'
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={confirmDelete}
//                                 className='flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200'
//                             >
//                                 Yes, Delete
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             {/* EDIT MODAL */}
//             {isEditing && (
//                 <div className='fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4'>
//                     <div className='bg-white rounded-[40px] p-10 w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto'>
//                         <button
//                             onClick={() => setIsEditing(false)}
//                             className='absolute top-8 right-8 text-gray-400 hover:text-gray-900'
//                         >
//                             <X size={24} />
//                         </button>
//                         <h2 className='text-3xl font-extrabold text-gray-900 mb-10'>
//                             Edit Project
//                         </h2>
//                         <ProjectDetailsStep
//                             formData={editFormData}
//                             handleInputChange={(e: any) =>
//                                 setEditFormData((prev) => ({
//                                     ...prev,
//                                     [e.target.name]: e.target.value,
//                                 }))
//                             }
//                         />
//                         <div className='mt-12 flex gap-4'>
//                             <button
//                                 onClick={() => setIsEditing(false)}
//                                 className='flex-1 py-4 bg-gray-100 rounded-2xl font-bold'
//                             >
//                                 Cancel
//                             </button>
//                             <button
//                                 onClick={handleSaveEdit}
//                                 disabled={isSaving}
//                                 className='flex-1 py-4 bg-[#4F46E5] text-white rounded-2xl font-bold flex items-center justify-center'
//                             >
//                                 {isSaving ? (
//                                     <Loader2
//                                         className='animate-spin'
//                                         size={20}
//                                     />
//                                 ) : (
//                                     'Update Project'
//                                 )}
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             )}
//         </header>
//     );
// }

// function StatCard({ label, value }: { label: string; value: number }) {
//     return (
//         <div className='flex items-center justify-between p-6 bg-[#F9FAFB] border border-[#EAECF0] rounded-[24px]'>
//             <div className='flex items-center gap-4'>
//                 <div className='w-10 h-10  flex items-center justify-center'>
//                     <CheckCircle2
//                         size={30}
//                         className='text-[#EAAA08]'
//                     />
//                 </div>
//                 <span className='text-[16px] font-bold text-[#344054]'>{label}</span>
//             </div>
//             <span className='text-3xl font-black text-[#101828]'>
//                 {String(value).padStart(2, '0')}
//             </span>
//         </div>
//     );
// }

// function DetailItem({ label, value, type, icon, bg }: any) {
//     const getPriorityBadgeStyles = (priority: string) => {
//         const p = String(priority).toUpperCase();
//         switch (p) {
//             case 'HIGH':
//                 return 'bg-red-50 text-red-600 border-red-100';
//             case 'MEDIUM':
//             case 'MID':
//                 return 'bg-orange-50 text-orange-500 border-orange-100';
//             case 'LOW':
//                 return 'bg-green-50 text-green-600 border-green-100';
//             default:
//                 return 'bg-gray-50 text-gray-600 border-gray-100';
//         }
//     };

//     return (
//         <div className='flex items-center gap-4'>
//             <div
//                 className={`w-12 h-12 flex items-center justify-center ${bg} rounded-2xl`}
//             >
//                 {icon}
//             </div>
//             <div>
//                 <p className='text-[10px] text-gray-400 font-black uppercase tracking-[0.1em] mb-1'>
//                     {label}
//                 </p>
//                 {type === 'status' ? (
//                     <span className='text-[12px] font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100'>
//                         {value}
//                     </span>
//                 ) : type === 'priority' ? (
//                     <span
//                         className={`text-[12px] font-bold flex items-center gap-1.5 px-4 py-1 rounded-full border ${getPriorityBadgeStyles(value)}`}
//                     >
//                         <Flag
//                             size={12}
//                             fill='currentColor'
//                         />{' '}
//                         {value}
//                     </span>
//                 ) : (
//                     <p className='text-[15px] font-extrabold text-[#101828]'>{value}</p>
//                 )}
//             </div>
//         </div>
//     );
// }