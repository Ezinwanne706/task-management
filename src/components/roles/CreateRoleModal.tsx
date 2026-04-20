/* eslint-disable @typescript-eslint/no-explicit-any */
// components/roles/CreateRoleModal.tsx

'use client';

import React, { useState } from 'react';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { createRole } from '@/actions/roles/createRole';
import { useToast } from '@/components/ui/toast';

interface CreateRoleModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess?: () => void;
}

export default function CreateRoleModal({
	isOpen,
	onClose,
	onSuccess,
}: CreateRoleModalProps) {
	const { showToast } = useToast();
	const [roleName, setRoleName] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		const trimmedName = roleName.trim();
		if (!trimmedName) {
			setError('Role name is required');
			return;
		}

		setIsLoading(true);

		try {
			console.log('📤 Creating role with name:', trimmedName);

			const response = await createRole(trimmedName);

			console.log('📥 Create role response:', response);

			if (response?.status === true) {
				showToast(`Role "${trimmedName}" created successfully!`, 'success');
				setRoleName('');
				onSuccess?.(); // This will refresh the roles list
				onClose();
			} else {
				throw new Error(response?.message || 'Failed to create role');
			}
		} catch (err: any) {
			console.error('❌ Create role caught error:', err);
			const errorMessage = err.message || 'Failed to create role';
			setError(errorMessage);
			showToast(errorMessage, 'error');
		} finally {
			setIsLoading(false);
		}
	};

	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm'>
			<div className='bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
				<div className='sticky top-0 bg-white border-b p-6 flex justify-between items-center rounded-t-2xl'>
					<h2 className='text-2xl font-bold text-gray-900'>Create New Role</h2>
					<button
						onClick={onClose}
						className='p-2 hover:bg-gray-100 rounded-full transition-colors'
					>
						<X size={20} />
					</button>
				</div>

				<form
					onSubmit={handleSubmit}
					className='p-6 space-y-6'
				>
					{error && (
						<div className='p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
							<AlertCircle
								size={16}
								className='mt-0.5 shrink-0'
							/>
							<div>
								<p className='font-medium'>Failed to create role</p>
								<p>{error}</p>
							</div>
						</div>
					)}

					<div className='space-y-2'>
						<label className='text-sm font-bold text-gray-900'>
							Role Name <span className='text-red-500'>*</span>
						</label>
						<input
							type='text'
							value={roleName}
							onChange={(e) => setRoleName(e.target.value)}
							placeholder='e.g., FRONTEND DEVELOPER, BACKEND DEVELOPER, UX/UI ENGINEER'
							className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-gray-400'
							disabled={isLoading}
						/>
						<p className='text-xs text-gray-400'>
							Create a role first, then you can invite users with this role.
						</p>
					</div>

					<div className='flex justify-end gap-3'>
						<button
							type='button'
							onClick={onClose}
							className='px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50'
							disabled={isLoading}
						>
							Cancel
						</button>
						<button
							type='submit'
							disabled={isLoading || !roleName.trim()}
							className='px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50 flex items-center gap-2'
						>
							{isLoading ? (
								<Loader2
									className='animate-spin'
									size={16}
								/>
							) : (
								'Create Role'
							)}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}
