/* eslint-disable react/no-unescaped-entities */
// src/components/roles/DeleteConfirmModal.tsx

import React from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

interface DeleteConfirmModalProps {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	roleName: string;
	isDeleting: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
	isOpen,
	onClose,
	onConfirm,
	roleName,
	isDeleting,
}) => {
	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 z-200 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4'>
			<div className='bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in duration-200'>
				<div className='flex flex-col items-center text-center'>
					<div className='w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4'>
						<AlertTriangle size={32} />
					</div>
					<h2 className='text-xl font-bold text-gray-900 mb-2'>Delete Role?</h2>
					<p className='text-gray-500 mb-6'>
						Are you sure you want to delete the role{' '}
						<span className='font-bold text-gray-700'>"{roleName}"</span>? This
						action cannot be undone.
					</p>
					<div className='flex w-full gap-3'>
						<button
							onClick={onClose}
							disabled={isDeleting}
							className='flex-1 px-4 py-3 text-sm font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50'
						>
							Cancel
						</button>
						<button
							onClick={onConfirm}
							disabled={isDeleting}
							className='flex-1 px-4 py-3 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
						>
							{isDeleting ? (
								<Loader2 className='animate-spin' size={18} />
							) : (
								'Delete'
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};