/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { useProjects } from '@/context/ProjectContext';
import { useToast } from '@/components/ui/toast';
import ProjectDetailsStep from '../ProjectForm/ProjectDetailsStep';
import { editProject } from '@/actions/projects/editProjects';
import { deleteProject } from '@/actions/projects/deleteProject';
import { Project } from '@/components/teamleads/MockData';

interface ProjectHeaderProps {
	project: Project;
	projectId?: string;
}

export default function ProjectHeader({ project, projectId }: ProjectHeaderProps) {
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

	// Calculate tasks due soon (tasks with deadline within 3 days)
	const getTasksDueSoon = () => {
		if (!project.tasks || !Array.isArray(project.tasks)) return 0;
		
		const threeDaysFromNow = new Date();
		threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
		
		return project.tasks.filter((task: any) => {
			if (!task.deadline) return false;
			const taskDeadline = new Date(task.deadline);
			return taskDeadline <= threeDaysFromNow && taskDeadline >= new Date();
		}).length;
	};

	const tasksDueSoon = getTasksDueSoon();

	const [editFormData, setEditFormData] = useState({
		title: project.title,
		description: project.description || '',
		deadline: project.deadline
			? new Date(project.deadline).toISOString().split('T')[0]
			: '',
		priority: project.priority || 'low',
	});

	useEffect(() => {
		setEditFormData({
			title: project.title,
			description: project.description || '',
			deadline: project.deadline
				? new Date(project.deadline).toISOString().split('T')[0]
				: '',
			priority: project.priority || 'low',
		});
	}, [project]);

	useEffect(() => {
		const timer = setTimeout(
			() => setAnimatedProgress(project.progress || 0),
			100,
		);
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

	const handleEditInputChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value } = e.target;
		setEditFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleSave = async (e?: React.MouseEvent) => {
		if (e) e.preventDefault();

		const projectIdValue = projectId || String(project.id);

		if (!projectIdValue) {
			showToast('Project ID is missing', 'error');
			return;
		}

		setIsSaving(true);
		try {
			const isoDate = editFormData.deadline
				? new Date(editFormData.deadline).toISOString()
				: new Date().toISOString();

			const response = await editProject(projectIdValue, {
				title: editFormData.title,
				description: editFormData.description,
				deadline: isoDate,
				dueDate: isoDate,
			});

			if (response?.status) {
				const newSlug = editFormData.title
					.toLowerCase()
					.replace(/\s+/g, '-')
					.replace(/[^\w-]/g, '');
				updateProject(projectIdValue, {
					...project,
					title: editFormData.title,
					description: editFormData.description,
					deadline: isoDate,
					priority: editFormData.priority as any,
					slug: newSlug,
				});

				showToast(response.message || 'Project updated!', 'success');
				setIsEditing(false);

				if (newSlug !== project.slug) {
					router.push(`/dashboard/projects/${newSlug}`);
				} else {
					router.refresh();
				}
			} else {
				showToast(response?.message || 'Update failed', 'error');
			}
		} catch (error: any) {
			showToast(error.message || 'An error occurred', 'error');
		} finally {
			setIsSaving(false);
		}
	};

	const handleConfirmDelete = async () => {
		const projectIdValue = projectId || String(project.id);

		setIsDeleting(true);
		try {
			const response = await deleteProject(projectIdValue);
			if (response?.status) {
				showToast('Project deleted successfully', 'success');
				removeProject(projectIdValue);
				router.push('/dashboard');
			} else {
				showToast(response?.message || 'Failed to delete project', 'error');
			}
		} catch (error: any) {
			showToast('Network error occurred', 'error');
		} finally {
			setIsDeleting(false);
			setShowDeleteConfirm(false);
		}
	};

	const getPriorityColor = (priority: string) => {
		switch (priority?.toLowerCase()) {
			case 'high':
				return 'bg-red-50 text-red-600 border-red-100';
			case 'mid':
				return 'bg-amber-50 text-amber-600 border-amber-100';
			case 'low':
				return 'bg-green-50 text-green-600 border-green-100';
			default:
				return 'bg-gray-50 text-gray-600 border-gray-100';
		}
	};

	const getProgressColor = (progress: number) => {
		if (progress >= 90) return '#22C55E';
		if (progress >= 30) return '#F59E0B';
		return '#EF4444';
	};

	// Calculate total tasks and completed tasks
	const totalTasks = project.tasks?.length || 0;
	const completedTasks = project.tasks?.filter((task: any) => task.completed)?.length || 0;

	const createdByName = project.createdBy?.name || 'Unknown User';
	const createdByAvatar = project.createdBy?.avatar || '/Profile.svg';

	return (
		<header
			id='project-summary'
			className='p-6 sm:p-8 bg-white transition-all duration-300'
		>
			<div className='flex justify-between items-center relative'>
				<div className='flex items-center gap-4'>
					<div className='bg-blue-600 p-2 rounded-xl text-white font-bold text-xl w-12 h-12 flex items-center justify-center shadow-sm'>
						{(project.title || 'U').charAt(0).toUpperCase()}
					</div>
					<HydrationSafeButton
						onClick={() => setIsOpen(!isOpen)}
						className='flex items-center gap-2 group text-left'
					>
						<h1 className='text-2xl md:text-3xl font-bold text-gray-900'>
							{project.title || 'Untitled Project'}
						</h1>
						{isOpen ? (
							<ChevronUp
								className='text-gray-400 shrink-0'
								size={24}
							/>
						) : (
							<ChevronDown
								className='text-gray-400 shrink-0'
								size={24}
							/>
						)}
					</HydrationSafeButton>
				</div>

				<div className='flex items-center gap-3'>
					<HydrationSafeButton className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl'>
						<MessageSquare size={22} />
					</HydrationSafeButton>
					<div className='relative'>
						<HydrationSafeButton className='p-2.5 text-gray-500 hover:bg-gray-50 rounded-xl relative'>
							<Bell size={22} />
							<span className='absolute top-2 right-2 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center border-2 border-white font-bold'>
								{tasksDueSoon}
							</span>
						</HydrationSafeButton>
					</div>
					<div
						className='relative'
						ref={menuRef}
					>
						<HydrationSafeButton
							onClick={() => setIsMenuOpen(!isMenuOpen)}
							className={`p-2.5 rounded-xl transition-all ${isMenuOpen ? 'bg-gray-100' : 'text-gray-500 hover:bg-gray-50'}`}
						>
							<MoreHorizontal size={22} />
						</HydrationSafeButton>
						{isMenuOpen && (
							<div className='absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 py-2'>
								<button
									onClick={() => {
										setIsMenuOpen(false);
										setIsEditing(true);
									}}
									className='w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors'
								>
									<Pencil
										size={18}
										className='text-blue-500'
									/>{' '}
									Edit Project
								</button>
								<div className='h-px bg-gray-50 mx-2' />
								<button
									onClick={() => {
										setIsMenuOpen(false);
										setShowDeleteConfirm(true);
									}}
									className='w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors'
								>
									<Trash2
										size={18}
										className='text-red-500'
									/>{' '}
									Delete Project
								</button>
							</div>
						)}
					</div>
				</div>
			</div>

			<div
				className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-500 mt-10 opacity-100' : 'max-h-0 opacity-0'}`}
			>
				<div className='mb-10'>
					<p className='text-[11px] font-bold text-gray-400 tracking-widest mb-6 uppercase'>
						Details
					</p>
					<div className='flex flex-wrap gap-8 md:gap-16'>
						<div className='flex items-center gap-4'>
							<div className='w-12 h-12 flex items-center justify-center bg-yellow-50/50 rounded-xl text-yellow-500'>
								<CheckCircle2 size={24} />
							</div>
							<div className='flex flex-col gap-1'>
								<p className='text-xs text-gray-400 font-medium'>Status</p>
								<span className='w-fit text-[11px] px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-bold'>
									{project.status || 'In Progress'}
								</span>
							</div>
						</div>

						<div className='flex items-center gap-4'>
							<div className='w-12 h-12 flex items-center justify-center bg-purple-50/50 rounded-xl text-purple-500'>
								<Calendar size={24} />
							</div>
							<div>
								<p className='text-xs text-gray-400 font-medium'>Deadline</p>
								<p className='text-sm font-bold text-gray-700'>
									{project.deadline
										? new Date(project.deadline).toLocaleDateString('en-US', {
												day: 'numeric',
												month: 'short',
												year: 'numeric',
											})
										: 'No deadline'}
								</p>
							</div>
						</div>

						<div className='flex items-center gap-4'>
							<div className='w-12 h-12 flex items-center justify-center bg-cyan-50/50 rounded-xl text-cyan-500'>
								<AlertCircle size={24} />
							</div>
							<div>
								<p className='text-xs text-gray-400 font-medium'>Priority</p>
								<div
									className={`flex items-center gap-1.5 px-3 py-1 border rounded-full text-[11px] font-bold ${getPriorityColor(project.priority)}`}
								>
									<Flag
										size={12}
										fill='currentColor'
									/>{' '}
									{project.priority || 'Low'}
								</div>
							</div>
						</div>

						<div className='flex items-center gap-4'>
							<div className='w-12 h-12 flex items-center justify-center bg-pink-50/50 rounded-xl text-pink-500'>
								<User2 size={24} />
							</div>
							<div>
								<p className='text-xs text-gray-400 font-medium'>Created By</p>
								<div className='flex items-center gap-2'>
									<div className='w-6 h-6 rounded-full overflow-hidden bg-gray-100'>
										{!imageError ? (
											<img
												src={createdByAvatar}
												alt={createdByName}
												className='w-full h-full object-cover'
												onError={() => setImageError(true)}
											/>
										) : (
											<div className='w-full h-full bg-blue-500 flex items-center justify-center text-white text-[10px] font-bold'>
												{createdByName.charAt(0)}
											</div>
										)}
									</div>
									<p className='text-sm font-bold text-gray-700'>
										{createdByName}
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className='mb-12'>
					<p className='text-[11px] font-bold text-gray-400 tracking-widest mb-3 uppercase'>
						Description
					</p>
					<p className='text-base text-gray-600 max-w-5xl leading-relaxed'>
						{project.description}
					</p>
				</div>

				<div>
					<div className='flex justify-between items-center mb-4'>
						<h2 className='text-[11px] font-bold text-gray-400 tracking-widest uppercase'>
							Progress{' '}
							<span className='text-red-500'>
								({completedTasks}/{totalTasks})
							</span>
						</h2>
						<span className='text-sm font-black text-red-500'>
							{project.progress || 0}%
						</span>
					</div>
					<div className='w-full h-3 bg-gray-100 rounded-full mb-10 overflow-hidden'>
						<div
							className='h-full rounded-full transition-all duration-1000'
							style={{
								width: `${animatedProgress}%`,
								backgroundColor: getProgressColor(project.progress || 0),
							}}
						/>
					</div>
				</div>
			</div>

			{/* EDIT MODAL */}
			{isEditing && (
				<div className='fixed inset-0 z-100 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4'>
					<div className='bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200'>
						<div className='p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50'>
							<h2 className='text-xl font-black text-gray-900'>
								Update Project
							</h2>
							<button
								onClick={() => setIsEditing(false)}
								className='p-2 hover:bg-white rounded-full transition-all border border-transparent hover:border-gray-200'
							>
								<X size={20} />
							</button>
						</div>
						<div className='p-8 overflow-y-auto max-h-[60vh]'>
							<ProjectDetailsStep
								formData={editFormData}
								handleInputChange={handleEditInputChange}
							/>
						</div>
						<div className='p-8 bg-gray-50 border-t border-gray-100 flex gap-4'>
							<button
								onClick={() => setIsEditing(false)}
								className='flex-1 py-4 text-sm font-bold text-gray-500 bg-white border border-gray-200 rounded-2xl'
							>
								Cancel
							</button>
							<button
								onClick={handleSave}
								disabled={isSaving}
								className='flex-1 py-4 text-sm font-bold bg-black text-white rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 disabled:bg-gray-400'
							>
								{isSaving ? (
									<Loader2
										className='animate-spin'
										size={18}
									/>
								) : (
									'Save Changes'
								)}
							</button>
						</div>
					</div>
				</div>
			)}

			{/* DELETE CONFIRMATION MODAL */}
			{showDeleteConfirm && (
				<div className='fixed inset-0 z-110 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4'>
					<div className='bg-white w-full max-w-md rounded-4xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200'>
						<div className='flex flex-col items-center text-center'>
							<div className='w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6'>
								<AlertTriangle size={40} />
							</div>
							<h2 className='text-2xl font-black text-gray-900 mb-2'>
								Delete Project?
							</h2>
							<p className='text-gray-500 mb-8 font-medium italic'>
								This action is permanent and will delete all associated tasks.
								Are you sure you want to proceed?
							</p>

							<div className='flex w-full gap-3'>
								<button
									onClick={() => setShowDeleteConfirm(false)}
									className='flex-1 py-4 text-sm font-bold text-gray-500 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all'
								>
									No, Keep it
								</button>
								<button
									onClick={handleConfirmDelete}
									disabled={isDeleting}
									className='flex-1 py-4 text-sm font-bold bg-red-600 text-white rounded-2xl hover:bg-red-700 transition-all flex items-center justify-center gap-2'
								>
									{isDeleting ? (
										<Loader2
											className='animate-spin'
											size={18}
										/>
									) : (
										'Yes, Delete'
									)}
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</header>
	);
}