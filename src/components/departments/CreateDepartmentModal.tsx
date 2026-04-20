// /* eslint-disable @typescript-eslint/no-explicit-any */
// // components/department/CreateDepartmentModal.tsx

// 'use client';

// import React, { useState } from 'react';
// import { X, Loader2, AlertCircle } from 'lucide-react';
// import { createDepartment } from '@/actions/department/createDepartment';
// import { useToast } from '@/components/ui/toast';

// interface CreateDepartmentModalProps {
// 	isOpen: boolean;
// 	onClose: () => void;
// 	onSuccess?: () => void;
// }

// export default function CreateDepartmentModal({ isOpen, onClose, onSuccess }: CreateDepartmentModalProps) {
// 	const { showToast } = useToast();
// 	const [departmentName, setDepartmentName] = useState('');
// 	const [description, setDescription] = useState('');
// 	const [isLoading, setIsLoading] = useState(false);
// 	const [error, setError] = useState('');

// 	const handleSubmit = async (e: React.FormEvent) => {
// 		e.preventDefault();
// 		setError('');

// 		if (!departmentName.trim()) {
// 			setError('Department name is required');
// 			return;
// 		}

// 		setIsLoading(true);

// 		try {
// 			const response = await createDepartment(departmentName.trim(), description.trim());

// 			if (response.status) {
// 				showToast(`Department "${departmentName}" created successfully!`, 'success');
// 				setDepartmentName('');
// 				setDescription('');
// 				onSuccess?.();
// 				onClose();
// 			}
// 		} catch (err: any) {
// 			setError(err.message || 'Failed to create department');
// 			showToast(err.message || 'Failed to create department', 'error');
// 		} finally {
// 			setIsLoading(false);
// 		}
// 	};

// 	if (!isOpen) return null;

// 	return (
// 		<div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm'>
// 			<div className='bg-white rounded-2xl shadow-2xl w-full max-w-md'>
// 				<div className='sticky top-0 bg-white border-b p-6 flex justify-between items-center rounded-t-2xl'>
// 					<h2 className='text-2xl font-bold text-gray-900'>Create Department</h2>
// 					<button
// 						onClick={onClose}
// 						className='p-2 hover:bg-gray-100 rounded-full transition-colors'
// 					>
// 						<X size={20} />
// 					</button>
// 				</div>

// 				<form onSubmit={handleSubmit} className='p-6 space-y-6'>
// 					{error && (
// 						<div className='p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
// 							<AlertCircle size={16} className='mt-0.5' />
// 							<span>{error}</span>
// 						</div>
// 					)}

// 					<div className='space-y-2'>
// 						<label className='text-sm font-bold text-gray-900'>
// 							Department Name <span className='text-red-500'>*</span>
// 						</label>
// 						<input
// 							type='text'
// 							value={departmentName}
// 							onChange={(e) => setDepartmentName(e.target.value)}
// 							placeholder='e.g., Engineering, Sales, Marketing'
// 							className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-gray-400 transition-all'
// 							disabled={isLoading}
// 						/>
// 					</div>

// 					<div className='space-y-2'>
// 						<label className='text-sm font-bold text-gray-900'>
// 							Description (Optional)
// 						</label>
// 						<textarea
// 							value={description}
// 							onChange={(e) => setDescription(e.target.value)}
// 							placeholder="Describe the department's purpose..."
// 							rows={3}
// 							className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-gray-400 transition-all resize-none'
// 							disabled={isLoading}
// 						/>
// 					</div>

// 					<div className='flex justify-end gap-3 pt-4 border-t'>
// 						<button
// 							type='button'
// 							onClick={onClose}
// 							className='px-6 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors'
// 							disabled={isLoading}
// 						>
// 							Cancel
// 						</button>
// 						<button
// 							type='submit'
// 							disabled={isLoading || !departmentName.trim()}
// 							className='px-6 py-2.5 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2'
// 						>
// 							{isLoading ? (
// 								<>
// 									<Loader2 size={18} className='animate-spin' />
// 									Creating...
// 								</>
// 							) : (
// 								'Create Department'
// 							)}
// 						</button>
// 					</div>
// 				</form>
// 			</div>
// 		</div>
// 	);
// }

/* eslint-disable @typescript-eslint/no-explicit-any */
// components/departments/CreateDepartmentModal.tsx

'use client';

import React, { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { createDepartment } from '@/actions/department/createDepartment';
import { useToast } from '@/components/ui/toast';

interface CreateDepartmentModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess?: () => void;
}

export default function CreateDepartmentModal({ isOpen, onClose, onSuccess }: CreateDepartmentModalProps) {
	const { showToast } = useToast();
	const [departmentName, setDepartmentName] = useState('');
	const [description, setDescription] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		const trimmedName = departmentName.trim();
		if (!trimmedName) {
			setError('Department name is required');
			return;
		}

		setIsLoading(true);

		try {
			console.log('📁 Creating department:', trimmedName);
			const response = await createDepartment(trimmedName, description.trim());

			console.log('📥 Create department response:', response);

			if (response.status) {
				showToast(`Department "${trimmedName}" created successfully!`, 'success');
				setDepartmentName('');
				setDescription('');
				onSuccess?.(); // This will refresh the departments list
				onClose();
			} else {
				throw new Error(response.message || 'Failed to create department');
			}
		} catch (err: any) {
			console.error('❌ Create department error:', err);
			const errorMessage = err.message || 'Failed to create department';
			setError(errorMessage);
			showToast(errorMessage, 'error');
		} finally {
			setIsLoading(false);
		}
	};

	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm'>
			<div className='bg-white rounded-2xl shadow-2xl w-full max-w-md'>
				<div className='sticky top-0 bg-white border-b p-6 flex justify-between items-center rounded-t-2xl'>
					<h2 className='text-2xl font-bold text-gray-900'>Create Department</h2>
					<button
						onClick={onClose}
						className='p-2 hover:bg-gray-100 rounded-full transition-colors'
					>
						<X size={20} />
					</button>
				</div>

				<form onSubmit={handleSubmit} className='p-6 space-y-6'>
					{error && (
						<div className='p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
							<AlertCircle size={16} className='mt-0.5' />
							<span>{error}</span>
						</div>
					)}

					<div className='space-y-2'>
						<label className='text-sm font-bold text-gray-900'>
							Department Name <span className='text-red-500'>*</span>
						</label>
						<input
							type='text'
							value={departmentName}
							onChange={(e) => setDepartmentName(e.target.value)}
							placeholder='e.g., Engineering, Sales, Marketing'
							className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-gray-400 transition-all'
							disabled={isLoading}
						/>
					</div>

					<div className='space-y-2'>
						<label className='text-sm font-bold text-gray-900'>
							Description (Optional)
						</label>
						<textarea
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Describe the department's purpose..."
							rows={3}
							className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-gray-400 transition-all resize-none'
							disabled={isLoading}
						/>
					</div>

					<div className='flex justify-end gap-3 pt-4 border-t'>
						<button
							type='button'
							onClick={onClose}
							className='px-6 py-2.5 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors'
							disabled={isLoading}
						>
							Cancel
						</button>
						<button
							type='submit'
							disabled={isLoading || !departmentName.trim()}
							className='px-6 py-2.5 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2'
						>
							{isLoading ? (
								<>
									<Loader2 size={18} className='animate-spin' />
									Creating...
								</>
							) : (
								'Create Department'
							)}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}