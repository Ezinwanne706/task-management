'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
	ListTodo,
	ChevronDown,
	Plus,
	MoreVertical,
	Flag,
	Clock,
	Trash2,
	Edit2,
	Search,
	X,
} from 'lucide-react';

import { useToast } from '@/components/ui/toast';
import NewTaskModal from '../project/NewTaskModal';
import Image from 'next/image';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';
import { useProjects } from '@/context/ProjectContext';

interface Task {
	id: number;
	title: string;
	owner?: { name: string; avatar: string };
	status: 'To-do' | 'Completed' | 'Overdue' | 'In Progress';
	priority: 'High' | 'Mid' | 'Low';
	deadline: string;
	isRelativeDeadline?: boolean;
}

interface TasksSectionProps {
	projectId: string;
}

export default function TasksSection({ projectId }: TasksSectionProps) {
	const { updateProjectProgress } = useProjects();
	const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [openOptionsId, setOpenOptionsId] = useState<number | null>(null);
	const [editingTask, setEditingTask] = useState<Task | null>(null);
	const [isSearchExpanded, setIsSearchExpanded] = useState(false);
	const [searchQuery, setSearchQuery] = useState('');

	const { showToast } = useToast();

	// Add ref to track previous progress values and prevent infinite loops
	const previousProgressRef = useRef({
		projectId,
		progress: 0,
		tasks: { total: 0, completed: 0, ongoing: 0, dueSoon: 0 }
	});

	const [allTasks, setAllTasks] = useState<Task[]>([
		{
			id: 1,
			title: 'Review design feedback from ma...',
			owner: { name: 'Chined..', avatar: 'https://i.pravatar.cc/100?u=1' },
			status: 'To-do',
			priority: 'High',
			deadline: '10/08/2024',
		},
		{
			id: 2,
			title: 'Update weekly report for Q4 t...',
			owner: { name: 'Bukola..', avatar: 'https://i.pravatar.cc/100?u=2' },
			status: 'To-do',
			priority: 'Mid',
			deadline: '10/08/2024',
		},
		{
			id: 3,
			title: 'Approve final copy for product lan...',
			owner: { name: 'Odulu A...', avatar: 'https://i.pravatar.cc/100?u=3' },
			status: 'Completed',
			priority: 'Mid',
			deadline: '10/08/2024',
		},
		{
			id: 4,
			title: 'Coordinate with finance for disbursement',
			owner: { name: 'Sade E...', avatar: 'https://i.pravatar.cc/100?u=4' },
			status: 'In Progress',
			priority: 'Low',
			deadline: '10/08/2024',
		},
		{
			id: 5,
			title: 'Test API integration for task tracking',
			owner: { name: 'Chined..', avatar: 'https://i.pravatar.cc/100?u=1' },
			status: 'Overdue',
			priority: 'High',
			deadline: '10/08/2024',
		},
		{
			id: 6,
			title: 'Prepare presentation for stakeholder sync',
			owner: { name: 'Bukola..', avatar: 'https://i.pravatar.cc/100?u=2' },
			status: 'To-do',
			priority: 'Mid',
			deadline: '10/08/2024',
		},
	]);

	const [myTasks, setMyTasks] = useState<Task[]>([
		{
			id: 101,
			title: 'Review design feedback from manage...',
			status: 'In Progress',
			priority: 'High',
			deadline: 'Today',
			isRelativeDeadline: true,
		},
		{
			id: 102,
			title: 'Update weekly report for Q4 targets',
			status: 'In Progress',
			priority: 'Mid',
			deadline: 'Tomorrow',
			isRelativeDeadline: true,
		},
		{
			id: 103,
			title: 'Coordinate with finance for disbursement',
			status: 'To-do',
			priority: 'Low',
			deadline: '10/08/2024',
		},
		{
			id: 104,
			title: 'Test API integration for task tracking',
			status: 'Overdue',
			priority: 'High',
			deadline: '10/08/2024',
		},
	]);

	const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);

	// FIXED: Update project progress whenever tasks change - with infinite loop protection
	useEffect(() => {
		// Don't run if projectId is missing
		if (!projectId) return;
		
		const totalTasks = allTasks.length;
		const completedTasks = allTasks.filter(
			(t) => t.status === 'Completed',
		).length;
		const ongoingTasks = allTasks.filter(
			(t) => t.status === 'In Progress',
		).length;
		const dueSoonTasks = allTasks.filter(
			(t) => t.deadline === 'Today' || t.deadline === 'Tomorrow',
		).length;

		const progress =
			totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

		const tasksUpdate = {
			total: totalTasks,
			completed: completedTasks,
			ongoing: ongoingTasks,
			dueSoon: dueSoonTasks,
		};

		// Check if values actually changed to prevent infinite loop
		const prev = previousProgressRef.current;
		if (
			prev.projectId === projectId &&
			prev.progress === progress &&
			prev.tasks.total === tasksUpdate.total &&
			prev.tasks.completed === tasksUpdate.completed &&
			prev.tasks.ongoing === tasksUpdate.ongoing &&
			prev.tasks.dueSoon === tasksUpdate.dueSoon
		) {
			return; // No changes, don't update
		}

		// Update the ref with current values
		previousProgressRef.current = {
			projectId,
			progress,
			tasks: tasksUpdate
		};

		// Use a small timeout to batch updates and prevent rapid successive calls
		const timeoutId = setTimeout(() => {
			updateProjectProgress(projectId, progress, tasksUpdate);
		}, 50);

		return () => clearTimeout(timeoutId);
	}, [allTasks, projectId]); // Removed updateProjectProgress from dependencies

	const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.checked) {
			setSelectedTaskIds(myTasks.map((t) => t.id));
		} else {
			setSelectedTaskIds([]);
		}
	};

	const handleSelectTask = (id: number) => {
		setSelectedTaskIds((prev) =>
			prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
		);
	};

	const handleDelete = (id: number) => {
		setAllTasks(allTasks.filter((t) => t.id !== id));
		setMyTasks(myTasks.filter((t) => t.id !== id));
		setOpenOptionsId(null);
		showToast('Task deleted successfully', 'success');
	};

	const handleOpenModal = (task?: Task) => {
		if (task) setEditingTask(task);
		else setEditingTask(null);
		setIsModalOpen(true);
		setOpenOptionsId(null);
	};

	const handleFormSubmit = (data: any) => {
		if (editingTask) {
			const updatedTask = { ...editingTask, ...data };
			const updateList = (list: Task[]) =>
				list.map((t) => (t.id === editingTask.id ? updatedTask : t));
			setAllTasks(updateList(allTasks));
			setMyTasks(updateList(myTasks));
			showToast('Task updated successfully!', 'success');
		} else {
			const newTask: Task = {
				id: Date.now(),
				title: data.title,
				status: data.status || 'To-do',
				priority: data.priority,
				deadline: data.deadline || 'No Deadline',
				isRelativeDeadline:
					data.deadline?.toLowerCase().includes('today') ||
					data.deadline?.toLowerCase().includes('tomorrow'),
				owner: { name: 'You', avatar: 'https://i.pravatar.cc/100?u=me' },
			};
			setAllTasks([newTask, ...allTasks]);
			setMyTasks([newTask, ...myTasks]);
			showToast('Task created successfully!', 'success');
		}
		setIsModalOpen(false);
	};

	const filteredTasks = (activeTab === 'all' ? allTasks : myTasks).filter(
		(task) => task.title.toLowerCase().includes(searchQuery.toLowerCase()),
	);

	const getStatusStyle = (status: Task['status']) => {
		switch (status) {
			case 'Completed':
				return 'bg-[#ECFDF3] text-[#027A48]';
			case 'Overdue':
				return 'bg-[#FFF1F0] text-[#D92D20]';
			case 'In Progress':
				return 'bg-[#EFF8FF] text-[#175CD3]';
			default:
				return 'bg-[#F2F4F7] text-[#344054]';
		}
	};

	const getPriorityStyle = (priority: Task['priority']) => {
		switch (priority) {
			case 'High':
				return 'text-[#D92D20] bg-[#FFF1F0] border-[#FEE2E2]';
			case 'Mid':
				return 'text-[#B54708] bg-[#FFFAEB] border-[#FEF0C7]';
			case 'Low':
				return 'text-[#027A48] bg-[#ECFDF3] border-[#D1FADF]';
			default:
				return 'text-gray-500 bg-gray-50 border-gray-100';
		}
	};

	return (
		<div id ='addproject-tasks' className='bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden'>
			<div className='p-6 pb-0'>
				<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
					<div className='flex items-center gap-3'>
						<div className='p-2 bg-[#3B82F6] rounded-lg text-white'>
							<ListTodo size={20} />
						</div>
						<h2 className='text-xl font-bold text-[#101828]'>
							{activeTab === 'all' ? 'All Tasks' : 'My Tasks'}
						</h2>
					</div>

					<div className='flex items-center gap-3 w-full sm:w-auto'>
						<div
							className={`relative transition-all duration-300 ease-in-out ${
								isSearchExpanded ? 'w-full sm:w-64' : 'w-auto'
							}`}
						>
							{!isSearchExpanded ? (
								<HydrationSafeButton
									onClick={() => setIsSearchExpanded(true)}
									className='flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold text-[#344054] hover:bg-gray-50'
								>
									<Image
										src='/Sort.svg'
										alt='Filter'
										width={18}
										height={18}
									/>
									Filter
									<ChevronDown
										size={16}
										className='text-[#667085]'
									/>
								</HydrationSafeButton>
							) : (
								<motion.div
									initial={{ opacity: 0, scale: 0.95 }}
									animate={{ opacity: 1, scale: 1 }}
									className='relative flex items-center'
								>
									<Search
										className='absolute left-3 text-[#667085]'
										size={16}
									/>
									<input
										autoFocus
										type='text'
										placeholder='Search tasks...'
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className='w-full pl-9 pr-8 py-2 bg-white border border-gray-300 rounded-lg text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20'
									/>
									<HydrationSafeButton
										onClick={() => {
											setIsSearchExpanded(false);
											setSearchQuery('');
										}}
										className='absolute right-2 p-1 text-[#667085] hover:bg-gray-100 rounded-md'
									>
										<X size={14} />
									</HydrationSafeButton>
								</motion.div>
							)}
						</div>

						<HydrationSafeButton
							onClick={() => handleOpenModal()}
							className='flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold hover:bg-[#101828] shrink-0'
						>
							<Plus size={18} /> New Task
						</HydrationSafeButton>
					</div>
				</div>

				<div className='flex gap-8'>
					{['all', 'my'].map((tab) => (
						<HydrationSafeButton
							key={tab}
							onClick={() => {
								setActiveTab(tab as any);
								setOpenOptionsId(null);
							}}
							className={`pb-4 text-sm font-semibold transition-all relative ${
								activeTab === tab ? 'text-[#3B82F6]' : 'text-[#667085]'
							}`}
						>
							{tab === 'all' ? 'All Tasks' : 'My Tasks'}
							{activeTab === tab && (
								<motion.div
									layoutId='activeTab'
									className='absolute bottom-0 left-0 w-full h-0.5 bg-[#3B82F6]'
								/>
							)}
						</HydrationSafeButton>
					))}
				</div>
			</div>

			<div className='overflow-x-auto'>
				<table className='w-full text-left border-t border-gray-200'>
					<thead className='bg-[#F9FAFB]'>
						<tr className='text-[#667085] text-xs font-semibold uppercase tracking-wider border-b border-gray-200 divide-x divide-gray-200'>
							{activeTab === 'my' && (
								<th className='py-4 px-6 w-10'>
									<input
										type='checkbox'
										onChange={handleSelectAll}
										checked={
											myTasks.length > 0 &&
											selectedTaskIds.length === myTasks.length
										}
										className='w-4 h-4 rounded border-gray-300 text-[#3B82F6] cursor-pointer'
									/>
								</th>
							)}

							<th className={`py-4 px-6 ${activeTab === 'all' ? 'pl-8' : ''}`}>
								Task Title
							</th>

							{activeTab === 'all' && (
								<th className='py-4 px-4 text-center'>Owner</th>
							)}

							<th className='py-4 px-4 text-center'>Status</th>

							<th className='py-4 px-4 text-center'>Priority</th>

							<th className='py-4 px-4 text-center'>Deadline</th>

							<th className='py-4 px-6 text-right'>Actions</th>
						</tr>
					</thead>

					<tbody className='divide-y divide-gray-200'>
						<AnimatePresence mode='popLayout'>
							{filteredTasks.map((task) => (
								<motion.tr
									key={task.id}
									layout
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, x: -20 }}
									transition={{ duration: 0.2 }}
									className='group hover:bg-gray-50 transition-colors divide-x divide-gray-200'
								>
									{activeTab === 'my' && (
										<td className='py-5 px-6'>
											<input
												type='checkbox'
												checked={selectedTaskIds.includes(task.id)}
												onChange={() => handleSelectTask(task.id)}
												className='w-4 h-4 rounded border-gray-300 text-[#3B82F6] cursor-pointer'
											/>
										</td>
									)}

									<td
										className={`py-5 px-6 ${activeTab === 'all' ? 'pl-8' : ''}`}
									>
										<span className='text-sm font-medium text-[#101828] block truncate max-w-[280px]'>
											{task.title}
										</span>
									</td>

									{activeTab === 'all' && task.owner && (
										<td className='py-5 px-4'>
											<div className='flex items-center justify-center gap-2'>
												<div className='w-6 h-6 rounded-full overflow-hidden bg-gray-100'>
													<img
														src={task.owner.avatar}
														alt={task.owner.name}
														className='w-full h-full object-cover'
													/>
												</div>
												<span className='text-sm text-[#475467] font-medium whitespace-nowrap'>
													{task.owner.name}
												</span>
											</div>
										</td>
									)}

									<td className='py-5 px-4 text-center'>
										<span
											className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${getStatusStyle(task.status)}`}
										>
											{task.status}
										</span>
									</td>

									<td className='py-5 px-4 text-center'>
										<span
											className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase ${getPriorityStyle(task.priority)}`}
										>
											<Flag
												size={10}
												fill='currentColor'
											/>
											{task.priority}
										</span>
									</td>

									<td className='py-5 px-4 text-center'>
										<div
											className={`inline-flex items-center gap-1.5 text-sm font-bold ${
												task.isRelativeDeadline
													? 'text-[#D92D20]'
													: 'text-[#475467]'
											}`}
										>
											{task.deadline}
											{task.isRelativeDeadline && <Clock size={14} />}
										</div>
									</td>

									<td className='py-5 px-6 text-right relative'>
										<HydrationSafeButton
											onClick={() =>
												setOpenOptionsId(
													openOptionsId === task.id ? null : task.id,
												)
											}
											className='p-2 text-[#98A2B3] hover:text-[#1D2939] border border-gray-200 rounded-lg bg-white shadow-sm transition-all'
										>
											<MoreVertical size={18} />
										</HydrationSafeButton>

										<AnimatePresence>
											{openOptionsId === task.id && (
												<motion.div
													initial={{ opacity: 0, scale: 0.9 }}
													animate={{ opacity: 1, scale: 1 }}
													exit={{ opacity: 0, scale: 0.9 }}
													className='absolute right-6 mt-2 w-32 bg-white border border-gray-200 rounded-xl shadow-xl z-10 overflow-hidden text-left'
												>
													<HydrationSafeButton
														onClick={() => handleOpenModal(task)}
														className='w-full px-4 py-2 text-left text-sm font-semibold text-[#344054] hover:bg-gray-50 flex items-center gap-2'
													>
														<Edit2 size={14} /> Edit
													</HydrationSafeButton>

													<HydrationSafeButton
														onClick={() => handleDelete(task.id)}
														className='w-full px-4 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2'
													>
														<Trash2 size={14} /> Delete
													</HydrationSafeButton>
												</motion.div>
											)}
										</AnimatePresence>
									</td>
								</motion.tr>
							))}
						</AnimatePresence>
					</tbody>
				</table>
			</div>

			<NewTaskModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				onSubmit={handleFormSubmit}
			/>
		</div>
	);
}