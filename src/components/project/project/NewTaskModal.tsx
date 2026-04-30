// 'use client';

// import { X, ChevronRight, ChevronLeft, Plus, Check } from 'lucide-react';
// import { useState } from 'react';
// import DatePicker from '@/components/ui/DatePicker';
// import Dropdown from '@/components/ui/Dropdown';
// import {
// 	CreateTaskPayload,
// 	TaskStatus,
// 	TaskPriority,
// } from '@/actions/tasks/createTask';

// interface ProjectMember {
// 	id: string;
// 	name: string;
// }

// interface NewTaskModalProps {
// 	isOpen: boolean;
// 	onClose: () => void;
// 	onSubmit: (taskData: CreateTaskPayload, userIds: string[]) => void;
// 	projectMembers: ProjectMember[];
// }

// export default function NewTaskModal({
// 	isOpen,
// 	onClose,
// 	onSubmit,
// 	projectMembers = [],
// }: NewTaskModalProps) {
// 	const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
// 	const [formData, setFormData] = useState({
// 		title: '',
// 		description: '',
// 		deadline: '',
// 		status: 'TO_DO' as TaskStatus,
// 		priority: 'LOW' as TaskPriority,
// 	});

// 	if (!isOpen) return null;

// 	const handleSubmit = () => {
// 		if (!formData.title.trim() || !formData.deadline) return;

// 		const payload: CreateTaskPayload = {
// 			title: formData.title,
// 			description: formData.description || ' ',
// 			deadline: new Date(formData.deadline).toISOString(),
// 			taskStatus: formData.status,
// 			taskPriority: formData.priority,
// 			taskType: 'PROJECT',
// 		};

// 		onSubmit(payload, selectedUserIds);
// 	};

// 	return (
// 		<div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4'>
// 			<div className='relative w-[640px] bg-white rounded-[20px] shadow-2xl flex flex-col overflow-hidden max-h-[90vh]'>
// 				{/* Header */}
// 				<div className='px-8 pt-8 pb-4 flex items-center justify-between'>
// 					<h2 className='text-[24px] font-bold text-gray-900'>
// 						New Project Task
// 					</h2>
// 					<button
// 						onClick={onClose}
// 						className='text-gray-400 hover:text-gray-600'
// 					>
// 						<X size={20} />
// 					</button>
// 				</div>

// 				<form className='flex-1 overflow-y-auto px-8 py-4 space-y-5'>
// 					<div>
// 						<label className='block text-[13px] font-bold text-gray-700 mb-2'>
// 							Task Title
// 						</label>
// 						<input
// 							type='text'
// 							value={formData.title}
// 							onChange={(e) =>
// 								setFormData({ ...formData, title: e.target.value })
// 							}
// 							className='w-full px-4 py-3 rounded-xl border border-gray-200 text-sm'
// 							placeholder='Task name...'
// 						/>
// 					</div>

// 					<div>
// 						<label className='block text-[13px] font-bold text-gray-700 mb-2'>
// 							Assign Members
// 						</label>
// 						<div className='flex flex-wrap gap-2'>
// 							{projectMembers.map((m) => (
// 								<button
// 									key={m.id}
// 									type='button'
// 									onClick={() =>
// 										setSelectedUserIds((prev) =>
// 											prev.includes(m.id)
// 												? prev.filter((id) => id !== m.id)
// 												: [...prev, m.id],
// 										)
// 									}
// 									className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors flex items-center gap-2 ${selectedUserIds.includes(m.id) ? 'bg-purple-600 text-white border-purple-600' : 'bg-gray-50 text-gray-600 border-gray-200'}`}
// 								>
// 									{m.name}{' '}
// 									{selectedUserIds.includes(m.id) && <Check size={12} />}
// 								</button>
// 							))}
// 						</div>
// 					</div>

// 					<div>
// 						<label className='block text-[13px] font-bold text-gray-700 mb-2'>
// 							Description
// 						</label>
// 						<textarea
// 							rows={3}
// 							value={formData.description}
// 							onChange={(e) =>
// 								setFormData({ ...formData, description: e.target.value })
// 							}
// 							className='w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none'
// 						/>
// 					</div>

// 					<div>
// 						<label className='block text-[13px] font-bold text-gray-700 mb-2'>
// 							Deadline
// 						</label>
// 						<DatePicker
// 							value={formData.deadline}
// 							onChange={(d) => setFormData({ ...formData, deadline: d })}
// 						/>
// 					</div>

// 					<div className='grid grid-cols-2 gap-4'>
// 						<div>
// 							<label className='block text-[13px] font-bold text-gray-700 mb-2'>
// 								Status
// 							</label>
// 							<Dropdown
// 								value={formData.status}
// 								options={[
// 									{ value: 'TO_DO', label: 'To-do' },
// 									{ value: 'IN_PROGRESS', label: 'In Progress' },
// 									{ value: 'COMPLETED', label: 'Completed' },
// 								]}
// 								onChange={(v) =>
// 									setFormData({ ...formData, status: v as TaskStatus })
// 								}
// 							/>
// 						</div>
// 						<div>
// 							<label className='block text-[13px] font-bold text-gray-700 mb-2'>
// 								Priority
// 							</label>
// 							<Dropdown
// 								value={formData.priority}
// 								options={[
// 									{ value: 'LOW', label: 'Low' },
// 									{ value: 'MEDIUM', label: 'Mid' },
// 									{ value: 'HIGH', label: 'High' },
// 								]}
// 								onChange={(v) =>
// 									setFormData({ ...formData, priority: v as TaskPriority })
// 								}
// 							/>
// 						</div>
// 					</div>
// 				</form>

// 				<div className='px-8 py-6 border-t flex justify-end gap-3'>
// 					<button
// 						onClick={onClose}
// 						className='px-8 py-3 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50'
// 					>
// 						Cancel
// 					</button>
// 					<button
// 						onClick={handleSubmit}
// 						className='px-8 py-3 bg-[#1A1C1E] text-white rounded-xl text-sm font-bold flex items-center gap-2'
// 					>
// 						<Plus size={18} /> Create Task
// 					</button>
// 				</div>
// 			</div>
// 		</div>
// 	);
// }
