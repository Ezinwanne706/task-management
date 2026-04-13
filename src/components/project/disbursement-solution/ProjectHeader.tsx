'use client';

import { useState, useEffect, useRef } from 'react';
import {
    ChevronDown,
    ChevronUp,
    MessageSquare,
    Bell,
    MoreHorizontal,
    CheckCircle2,
    Calendar,
    AlertCircle,
    User2,
    Flag,
    Pencil,
    Trash2,
    X,
    Loader2,
    AlertTriangle,
} from 'lucide-react';
import { useRouter } from 'next/navigation'; 
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import { Project, useProjects } from '@/context/ProjectContext'; 
import { useToast } from '@/components/ui/toast'; 
import ProjectDetailsStep from '../ProjectForm/ProjectDetailsStep'; 
import { editProject } from '@/actions/projects/editProjects';
import { deleteProject } from '@/actions/projects/deleteProject';

interface ProjectHeaderProps {
    project: Project;
}

export default function ProjectHeader({ project }: ProjectHeaderProps) {
    const router = useRouter();
    const { showToast } = useToast();
    const { updateProject, removeProject } = useProjects(); 

    const [isOpen, setIsOpen] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [animatedProgress, setAnimatedProgress] = useState(0);
    const [imageError, setImageError] = useState(false);
    
    const menuRef = useRef<HTMLDivElement>(null);

    const [editFormData, setEditFormData] = useState({
        title: project.title ,
        description: project.description || '',
        deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
        priority: project.priority || 'low',
    });

    useEffect(() => {
        setEditFormData({
            title: project.title ,
            description: project.description || '',
            deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
            priority: project.priority || 'low',
        });
    }, [project]);

    useEffect(() => {
        const timer = setTimeout(() => setAnimatedProgress(project.progress || 0), 100);
        return () => clearTimeout(timer);
    }, [project.progress]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setEditFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e?: React.MouseEvent) => {
        if (e) e.preventDefault(); 
        if (!project.id) {
            showToast("Project ID is missing", "error");
            return;
        }

        setIsSaving(true);
        try {
            const isoDate = editFormData.deadline 
                ? new Date(editFormData.deadline).toISOString() 
                : new Date().toISOString();

            const response = await editProject(project.id, {
                title: editFormData.title,
                description: editFormData.description,
                deadline: isoDate,
                dueDate: isoDate,
            });

            if (response?.status) {
                const newSlug = editFormData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
                updateProject(project.id, {
                    ...project,
                    title: editFormData.title,
                    description: editFormData.description,
                    deadline: isoDate,
                    priority: editFormData.priority as any,
                    slug: newSlug
                });

                showToast(response.message || "Project updated!", "success");
                setIsEditing(false);

                if (newSlug !== project.slug) {
                    router.push(`/dashboard/projects/${newSlug}`);
                } else {
                    router.refresh(); 
                }
            } else {
                showToast(response?.message || "Update failed", "error");
            }
        } catch (error: any) {
            showToast(error.message || "An error occurred", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        try {
            const response = await deleteProject(project.id);
            if (response.status || response.success) {
                showToast("Project deleted successfully", "success");
                removeProject(project.id);
                router.push('/dashboard/project');
            } else {
                showToast(response.message || "Failed to delete project", "error");
            }
        } catch (error: any) {
            showToast("Network error occurred", "error");
        } finally {
            setIsDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    // --- Dynamic Color Logic (Synced with ProjectCard) ---
    const getPriorityColor = (priority: string) => {
        switch (priority?.toLowerCase()) {
            case 'high': return 'bg-red-50 text-red-600 border-red-100';
            case 'mid': return 'bg-amber-50 text-amber-600 border-amber-100';
            default: return 'bg-green-50 text-green-600 border-green-100';
        }
    };

    const getProgressTheme = (val: number) => {
        if (val < 30) return { color: '#EF4444' }; // Red
        if (val < 80) return { color: '#D97706' }; // Amber
        return { color: '#16A34A' }; // Green
    };

    const theme = getProgressTheme(project.progress || 0);

    const createdByName = project.createdBy?.name || 'Unknown User';
    const createdByAvatar = project.createdBy?.avatar || '/Profile.svg';

    return (
        <header id='project-summary' className='p-6 sm:p-8 bg-white transition-all duration-300'>
            {/* ... Top Navigation Row ... */}
            <div className='flex justify-between items-center relative'>
                <div className='flex items-center gap-4'>
                    <div className='bg-blue-600 p-2 rounded-xl text-white font-bold text-xl w-12 h-12 flex items-center justify-center shadow-sm'>
                        {(project.title || "U").charAt(0).toUpperCase()}
                    </div>
                    <HydrationSafeButton onClick={() => setIsOpen(!isOpen)} className='flex items-center gap-2 group text-left'>
                        <h1 className='text-2xl md:text-3xl font-bold text-gray-900'>{project.title || "Untitled Project"}</h1>
                        {isOpen ? <ChevronUp className='text-gray-400 shrink-0' size={24} /> : <ChevronDown className='text-gray-400 shrink-0' size={24} />}
                    </HydrationSafeButton>
                </div>

                <div className='flex items-center gap-3'>
                    <HydrationSafeButton className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl'><MessageSquare size={22} /></HydrationSafeButton>
                    <div className='relative'><HydrationSafeButton className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl relative'><Bell size={22} /><span className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold'>{project.tasks?.dueSoon || 0}</span></HydrationSafeButton></div>
                    <div className='relative' ref={menuRef}>
                        <HydrationSafeButton onClick={() => setIsMenuOpen(!isMenuOpen)} className={`p-2.5 rounded-xl transition-all ${isMenuOpen ? 'bg-gray-100' : 'text-gray-500 hover:bg-gray-50'}`}><MoreHorizontal size={22} /></HydrationSafeButton>
                        {isMenuOpen && (
                            <div className='absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 py-2'>
                                <button onClick={() => { setIsMenuOpen(false); setIsEditing(true); }} className='w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'><Pencil size={18} className='text-blue-500' /> Edit Project</button>
                                <div className='h-px bg-gray-50 mx-2' />
                                <button onClick={() => { setIsMenuOpen(false); setShowDeleteConfirm(true); }} className='w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors'><Trash2 size={18} className='text-red-500' /> Delete Project</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-[2000px] mt-10 opacity-100' : 'max-h-0 opacity-0'}`}>
                {/* ... Details Row ... */}
                <div className='mb-10'>
                    <p className='text-[11px] font-bold text-gray-400 tracking-widest mb-6 uppercase'>Details</p>
                    <div className='flex flex-wrap gap-8 md:gap-16'>
                        <div className='flex items-center gap-4'>
                            <div className='w-12 h-12 flex items-center justify-center bg-yellow-50/50 rounded-xl text-yellow-500'><CheckCircle2 size={24} /></div>
                            <div className='flex flex-col gap-1'>
                                <p className='text-xs text-gray-400 font-medium'>Status</p>
                                <span className='w-fit text-[11px] px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-bold'>{project.status || 'In Progress'}</span>
                            </div>
                        </div>

                        <div className='flex items-center gap-4'>
                            <div className='w-12 h-12 flex items-center justify-center bg-purple-50/50 rounded-xl text-purple-500'><Calendar size={24} /></div>
                            <div>
                                <p className='text-xs text-gray-400 font-medium'>Deadline</p>
                                <p className='text-sm font-bold text-gray-700'>{project.deadline ? new Date(project.deadline).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No deadline'}</p>
                            </div>
                        </div>

                        <div className='flex items-center gap-4'>
                            <div className='w-12 h-12 flex items-center justify-center bg-cyan-50/50 rounded-xl text-cyan-500'><AlertCircle size={24} /></div>
                            <div>
                                <p className='text-xs text-gray-400 font-medium'>Priority</p>
                                <div className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-[11px] font-bold ${getPriorityColor(project.priority)}`}><Flag size={12} fill='currentColor' /> {project.priority || 'Low'}</div>
                            </div>
                        </div>

                        <div className='flex items-center gap-4'>
                            <div className='w-12 h-12 flex items-center justify-center bg-pink-50/50 rounded-xl text-pink-500'><User2 size={24} /></div>
                            <div>
                                <p className='text-xs text-gray-400 font-medium'>Created By</p>
                                <div className='flex items-center gap-2'>
                                    <div className='w-6 h-6 rounded-full overflow-hidden bg-gray-100'>
                                        {!imageError ? <img src={createdByAvatar} alt={createdByName} className='w-full h-full object-cover' onError={() => setImageError(true)} /> : <div className='w-full h-full bg-blue-500 flex items-center justify-center text-white text-[10px] font-bold'>{createdByName.charAt(0)}</div>}
                                    </div>
                                    <p className='text-sm font-bold text-gray-700'>{createdByName}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className='mb-12'>
                    <p className='text-[11px] font-bold text-gray-400 tracking-widest mb-3 uppercase'>Description</p>
                    <p className='text-base text-gray-600 max-w-5xl leading-relaxed'>{project.description }</p>
                </div>

                {/* --- STRIPED PROGRESS BAR (Calculated Like Card) --- */}
                <div>
                    <div className='flex justify-between items-center mb-4'>
                        <h2 className='text-[11px] font-bold text-gray-400 tracking-widest uppercase'>
                            Progress 
                            <span className='font-bold ml-1' style={{ color: theme.color }}>
                                ({project.tasks?.completed || 0}/{project.tasks?.total || 0})
                            </span>
                        </h2>
                        <span className='text-sm font-black' style={{ color: theme.color }}>
                            {project.progress || 0}%
                        </span>
                    </div>
                    <div className='w-full h-3.5 bg-gray-100 rounded-full mb-10 overflow-hidden'>
                        <div 
                            className='h-full rounded-full transition-all duration-1000' 
                            style={{ 
                                width: `${animatedProgress}%`, 
                                backgroundColor: theme.color,
                                backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.35) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.35) 75%, transparent 75%, transparent)`,
                                backgroundSize: '18px 18px'
                            }} 
                        />
                    </div>
                </div>
            </div>

            {/* ... Modals (Edit/Delete) ... */}
            {isEditing && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="text-xl font-black text-gray-900">Update Project</h2>
                            <button onClick={() => setIsEditing(false)} className="p-2 hover:bg-white rounded-full transition-all border border-transparent hover:border-gray-200"><X size={20} /></button>
                        </div>
                        <div className="p-8 overflow-y-auto max-h-[60vh]">
                            <ProjectDetailsStep formData={editFormData} handleInputChange={handleEditInputChange} />
                        </div>
                        <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                            <button onClick={() => setIsEditing(false)} className="flex-1 py-4 text-sm font-bold text-gray-500 bg-white border border-gray-200 rounded-2xl">Cancel</button>
                            <button onClick={handleSave} disabled={isSaving} className="flex-1 py-4 text-sm font-bold bg-black text-white rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:bg-gray-400">{isSaving ? <Loader2 className="animate-spin" size={18} /> : 'Save Changes'}</button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteConfirm && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6">
                                <AlertTriangle size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 mb-2">Delete Project?</h2>
                            <p className="text-gray-500 mb-8 font-medium italic">This action is permanent and will delete all associated tasks. Are you sure you want to proceed?</p>
                            
                            <div className="flex w-full gap-3">
                                <button 
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="flex-1 py-4 text-sm font-bold text-gray-500 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all"
                                >
                                    No, Keep it
                                </button>
                                <button 
                                    onClick={handleConfirmDelete}
                                    disabled={isDeleting}
                                    className="flex-1 py-4 text-sm font-bold bg-red-600 text-white rounded-2xl hover:bg-red-700 transition-all flex items-center justify-center gap-2"
                                >
                                    {isDeleting ? <Loader2 className="animate-spin" size={18} /> : 'Yes, Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
// 'use client';

// import { useState, useEffect } from 'react';
// import {
// 	ChevronDown,
// 	ChevronUp,
// 	MessageSquare,
// 	Bell,
// 	MoreHorizontal,
// 	CheckCircle2,
// 	Calendar,
// 	AlertCircle,
// 	User2,
// 	Flag,
// } from 'lucide-react';
// import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
// import { Project } from '@/context/ProjectContext';

// interface ProjectHeaderProps {
// 	project: Project;
// }

// export default function ProjectHeader({ project }: ProjectHeaderProps) {
// 	const [isOpen, setIsOpen] = useState(true);
// 	const [animatedProgress, setAnimatedProgress] = useState(0);
// 	const [imageError, setImageError] = useState(false);

// 	useEffect(() => {
// 		const timer = setTimeout(() => {
// 			setAnimatedProgress(project.progress);
// 		}, 100);
// 		return () => clearTimeout(timer);
// 	}, [project.progress]);

// 	const scrollToComments = () => {
// 		const commentsSection = document.getElementById('comments-section');
// 		if (commentsSection) {
// 			commentsSection.scrollIntoView({ behavior: 'smooth' });
// 		}
// 	};

// 	const getPriorityColor = (priority: string) => {
// 		switch (priority) {
// 			case 'high':
// 				return 'bg-red-50 text-red-600 border-red-100';
// 			case 'mid':
// 				return 'bg-amber-50 text-amber-600 border-amber-100';
// 			case 'low':
// 				return 'bg-green-50 text-green-600 border-green-100';
// 			default:
// 				return 'bg-gray-50 text-gray-600 border-gray-100';
// 		}
// 	};

// 	const getProgressColor = (progress: number) => {
// 		if (progress >= 90) return '#22C55E'; // Green
// 		if (progress >= 30) return '#F59E0B'; // Amber
// 		return '#EF4444'; // Red
// 	};

// 	const getProgressStripeColor = (progress: number) => {
// 		if (progress >= 90) return 'rgba(255,255,255,0.3)';
// 		if (progress >= 30) return 'rgba(255,255,255,0.3)';
// 		return 'rgba(255,255,255,0.3)';
// 	};

// 	const formattedDeadline = project.deadline
// 		? new Date(project.deadline).toLocaleDateString('en-US', {
// 				day: 'numeric',
// 				month: 'short',
// 				year: 'numeric',
// 			})
// 		: 'No deadline';

// 	const projectInitial = project.projectName
// 		? project.projectName.charAt(0).toUpperCase()
// 		: 'P';

// 	// Safely access createdBy with fallbacks
// 	const createdByName = project.createdBy?.name || 'Unknown User';
// 	const createdByAvatar = project.createdBy?.avatar || '/Profile.svg';

// 	return (
// 		<header id='project-summary' className='p-6 sm:p-8 bg-white transition-all duration-300'>
// 			{/* Top Bar */}
// 			<div className='flex justify-between items-center'>
// 				<div className='flex items-center gap-4'>
// 					<div className='bg-blue-600 p-2 rounded-xl text-white font-bold text-xl w-12 h-12 flex items-center justify-center shadow-sm'>
// 						{projectInitial}
// 					</div>

// 					<HydrationSafeButton
// 						onClick={() => setIsOpen(!isOpen)}
// 						className='flex items-center gap-2 group'
// 					>
// 						<h1 className='text-2xl md:text-3xl font-bold text-gray-900'>
// 							{project.title|| 'Untitled Project'}
// 						</h1>
// 						{isOpen ? (
// 							<ChevronUp
// 								className='text-gray-400'
// 								size={24}
// 							/>
// 						) : (
// 							<ChevronDown
// 								className='text-gray-400'
// 								size={24}
// 							/>
// 						)}
// 					</HydrationSafeButton>
// 				</div>

// 				<div className='flex items-center gap-3'>
// 					<HydrationSafeButton
// 						onClick={scrollToComments}
// 						className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors'
// 						aria-label='Scroll to comments'
// 					>
// 						<MessageSquare size={22} />
// 					</HydrationSafeButton>

// 					<div className='relative'>
// 						<HydrationSafeButton
// 							className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors relative'
// 							aria-label='Notifications'
// 						>
// 							<Bell size={22} />
// 							<span className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold'>
// 								{project.tasks?.dueSoon || 0}
// 							</span>
// 						</HydrationSafeButton>
// 					</div>

// 					<HydrationSafeButton
// 						className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors'
// 						aria-label='More options'
// 					>
// 						<MoreHorizontal size={22} />
// 					</HydrationSafeButton>
// 				</div>
// 			</div>

// 			{/* Collapsible Content */}
// 			<div
// 				className={`transition-all duration-500 ease-in-out overflow-hidden ${
// 					isOpen ? 'max-h-[1000px] mt-10 opacity-100' : 'max-h-0 opacity-0'
// 				}`}
// 			>
// 				{/* Details Row */}
// 				<div className='mb-10'>
// 					<p className='text-[11px] font-bold text-gray-400 tracking-widest mb-6 uppercase'>
// 						Details
// 					</p>
// 					<div className='flex flex-wrap gap-8 md:gap-16'>
// 						{/* Status */}
// 						<div className='flex items-center gap-4'>
// 							<div className='w-12 h-12 flex items-center justify-center bg-yellow-50/50 rounded-xl text-yellow-500'>
// 								<CheckCircle2 size={24} />
// 							</div>
// 							<div className='flex flex-col gap-1'>
// 								<p className='text-xs text-gray-400 font-medium'>Status</p>
// 								<span className='w-fit text-[11px] px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-bold'>
// 									{project.status || 'In Progress'}
// 								</span>
// 							</div>
// 						</div>

// 						{/* Deadline */}
// 						<div className='flex items-center gap-4'>
// 							<div className='w-12 h-12 flex items-center justify-center bg-purple-50/50 rounded-xl text-purple-500'>
// 								<Calendar size={24} />
// 							</div>
// 							<div>
// 								<p className='text-xs text-gray-400 font-medium'>Deadline</p>
// 								<p className='text-sm font-bold text-gray-700'>
// 									{formattedDeadline}
// 								</p>
// 							</div>
// 						</div>

// 						{/* Priority */}
// 						<div className='flex items-center gap-4'>
// 							<div className='w-12 h-12 flex items-center justify-center bg-cyan-50/50 rounded-xl text-cyan-500'>
// 								<AlertCircle size={24} />
// 							</div>
// 							<div>
// 								<p className='text-xs text-gray-400 font-medium'>Priority</p>
// 								<div
// 									className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-[11px] font-bold ${getPriorityColor(project.priority)}`}
// 								>
// 									<Flag
// 										size={12}
// 										fill='currentColor'
// 									/>
// 									{project.priority
// 										? project.priority.charAt(0).toUpperCase() +
// 											project.priority.slice(1)
// 										: 'Low'}
// 								</div>
// 							</div>
// 						</div>

// 						{/* Created By */}
// 						<div className='flex items-center gap-4'>
// 							<div className='w-12 h-12 flex items-center justify-center bg-pink-50/50 rounded-xl text-pink-500'>
// 								<User2 size={24} />
// 							</div>
// 							<div>
// 								<p className='text-xs text-gray-400 font-medium'>Created By</p>
// 								<div className='flex items-center gap-2'>
// 									<div className='w-6 h-6 rounded-full overflow-hidden bg-gray-100'>
// 										{!imageError ? (
// 											<img
// 												src={createdByAvatar}
// 												alt={createdByName}
// 												className='w-full h-full object-cover'
// 												onError={() => setImageError(true)}
// 											/>
// 										) : (
// 											<div className='w-full h-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold'>
// 												{createdByName.charAt(0)}
// 											</div>
// 										)}
// 									</div>
// 									<p className='text-sm font-bold text-gray-700'>
// 										{createdByName}
// 									</p>
// 								</div>
// // 							</div>
// // 						</div>
// 					</div>
// 				</div>

// 				{/* Description */}
// 				<div className='mb-12'>
// 					<p className='text-[11px] font-bold text-gray-400 tracking-widest mb-3 uppercase'>
// 						Description
// 					</p>
// 					<p className='text-base text-gray-600 max-w-5xl leading-relaxed'>
// 						{project.description || 'No description provided.'}
// 					</p>
// 				</div>

// 				{/* Progress Section */}
// 				<div>
// 					<div className='flex justify-between items-center mb-4'>
// 						<h2 className='text-[11px] font-bold text-gray-400 tracking-widest uppercase'>
// 							Progress{' '}
// 							<span className='text-red-500 font-bold'>
// 								({project.tasks?.completed || 0}/{project.tasks?.total || 0})
// 							</span>
// 						</h2>
// 						<span className='text-sm font-black text-red-500'>
// 							{project.progress || 0}%
// 						</span>
// 					</div>

// 					{/* FIXED: Animated striped progress bar */}
// 					<div className='progress-bar-container w-full h-3 bg-gray-100 rounded-full mb-10 overflow-hidden'>
// 						<div
// 							className='h-full rounded-full animate-striped-move'
// 							style={{
// 								width: `${animatedProgress}%`,
// 								backgroundColor: getProgressColor(project.progress || 0),
// 								backgroundImage: `linear-gradient(45deg, ${getProgressStripeColor(project.progress || 0)} 25%, transparent 25%, transparent 50%, ${getProgressStripeColor(project.progress || 0)} 50%, ${getProgressStripeColor(project.progress || 0)} 75%, transparent 75%, transparent)`,
// 								backgroundSize: '20px 20px',
// 								transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
// 							}}
// 						/>
// 					</div>

// 					{/* Stat Cards */}
// 					<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
// 						<div className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'>
// 							<div className='flex items-center gap-4'>
// 								<div className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'>
// 									<CheckCircle2 size={25} />
// 								</div>
// 								<span className='text-sm font-bold text-gray-600'>
// 									Completed Tasks
// 								</span>
// 							</div>
// 							<span className='text-3xl font-black text-gray-900'>
// 								{(project.tasks?.completed || 0).toString().padStart(2, '0')}
// 							</span>
// 						</div>

// 						<div className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'>
// 							<div className='flex items-center gap-4'>
// 								<div className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'>
// 									<CheckCircle2 size={25} />
// 								</div>
// 								<span className='text-sm font-bold text-gray-600'>
// 									Ongoing Tasks
// 								</span>
// 							</div>
// 							<span className='text-3xl font-black text-gray-900'>
// 								{(project.tasks?.ongoing || 0).toString().padStart(2, '0')}
// 							</span>
// 						</div>

// 						<div className='flex items-center justify-between p-5 bg-gray-50/40 border border-gray-100 rounded-[24px] transition-all duration-300 ease-out hover:shadow-lg hover:bg-yellow-50 hover:shadow-gray-200/50 hover:-translate-y-1 group cursor-default'>
// 							<div className='flex items-center gap-4'>
// 								<div className='text-yellow-500 p-2 rounded-full shadow-sm transition-transform duration-300 group-hover:scale-110'>
// 									<CheckCircle2 size={25} />
// 								</div>
// 								<span className='text-sm font-bold text-gray-600'>
// 									Due Soon
// 								</span>
// 							</div>
// 							<span className='text-3xl font-black text-gray-900'>
// 								{(project.tasks?.dueSoon || 0).toString().padStart(2, '0')}
// 							</span>
// 						</div>
// 					</div>
// 				</div>
// 			</div>
// 		</header>
// 	);
// }
