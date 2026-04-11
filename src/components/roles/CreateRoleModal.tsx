/* eslint-disable @typescript-eslint/no-explicit-any */
// components/role/CreateRoleModal.tsx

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

const defaultPermissions = [
	'view_users',
	'create_users',
	'edit_users',
	'delete_users',
	'view_projects',
	'create_projects',
	'edit_projects',
	'delete_projects',
	'view_tasks',
	'create_tasks',
	'edit_tasks',
	'delete_tasks',
];

export default function CreateRoleModal({ isOpen, onClose, onSuccess }: CreateRoleModalProps) {
	const { showToast } = useToast();
	const [roleName, setRoleName] = useState('');
	const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	const handleTogglePermission = (permission: string) => {
		setSelectedPermissions(prev =>
			prev.includes(permission)
				? prev.filter(p => p !== permission)
				: [...prev, permission]
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		if (!roleName.trim()) {
			setError('Role name is required');
			return;
		}

		setIsLoading(true);

		try {
			const response = await createRole(roleName.trim(), selectedPermissions);
			
			if (response.status) {
				showToast(`Role "${roleName}" created successfully!`, 'success');
				setRoleName('');
				setSelectedPermissions([]);
				onSuccess?.();
				onClose();
			}
		} catch (err: any) {
			setError(err.message || 'Failed to create role');
			showToast(err.message || 'Failed to create role', 'error');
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

				<form onSubmit={handleSubmit} className='p-6 space-y-6'>
					{error && (
						<div className='p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
							<AlertCircle size={16} className='mt-0.5' />
							<span>{error}</span>
						</div>
					)}

					{/* Role Name */}
					<div className='space-y-2'>
						<label className='text-sm font-bold text-gray-900'>
							Role Name <span className='text-red-500'>*</span>
						</label>
						<input
							type='text'
							value={roleName}
							onChange={(e) => setRoleName(e.target.value)}
							placeholder='e.g., Team Lead, Manager, Developer'
							className='w-full p-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-gray-400 transition-all'
							disabled={isLoading}
						/>
					</div>

					{/* Permissions Section */}
					<div className='space-y-4'>
						<label className='text-sm font-bold text-gray-900'>
							Permissions
						</label>
						<div className='border rounded-xl p-4 bg-gray-50'>
							<div className='grid grid-cols-2 md:grid-cols-3 gap-2'>
								{defaultPermissions.map((permission) => (
									<label
										key={permission}
										className='flex items-center gap-2 text-sm text-gray-600 cursor-pointer'
									>
										<input
											type='checkbox'
											checked={selectedPermissions.includes(permission)}
											onChange={() => handleTogglePermission(permission)}
											className='w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
											disabled={isLoading}
										/>
										<span>{permission.replace(/_/g, ' ')}</span>
									</label>
								))}
							</div>
						</div>

						{selectedPermissions.length > 0 && (
							<div className='p-3 bg-green-50 border border-green-100 rounded-lg'>
								<p className='text-sm font-medium text-green-800'>
									{selectedPermissions.length} permission(s) selected
								</p>
							</div>
						)}
					</div>

					{/* Actions */}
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
							disabled={isLoading || !roleName.trim()}
							className='px-6 py-2.5 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2'
						>
							{isLoading ? (
								<>
									<Loader2 size={18} className='animate-spin' />
									Creating...
								</>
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