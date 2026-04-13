/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useState, useEffect } from 'react';
import { useInviteTeamLead } from '@/actions/invite/hooks/useInviteTeamLead';
import { getDepartments, Department } from '@/actions/departments/getDepartments';
import { getRoles, Role } from '@/actions/roles/getRoles';
import CreateRoleModal from '@/components/roles/CreateRoleModal';
import Image from 'next/image';
import { Loader2, AlertCircle, Plus } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface InviteLeadProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess?: () => void;
}

const InviteLead: React.FC<InviteLeadProps> = ({
	isOpen,
	onClose,
	onSuccess,
}) => {
	const { showToast } = useToast();
	const [formData, setFormData] = useState({
		firstName: '',
		lastName: '',
		email: '',
		phoneNumber: '',
		departmentId: '',
		roleId: '',
	});

	const [departments, setDepartments] = useState<Department[]>([]);
	const [roles, setRoles] = useState<Role[]>([]);
	const [loadingData, setLoadingData] = useState(false);
	const [showSuccess, setShowSuccess] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [inviteError, setInviteError] = useState<string | null>(null);
	const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
	const { inviteLead, loading, error } = useInviteTeamLead();

	const loadData = async () => {
		setLoadingData(true);
		try {
			const [depts, roleList] = await Promise.all([
				getDepartments(),
				getRoles(),
			]);
			setDepartments(depts);
			setRoles(roleList);
			console.log('✅ Loaded departments:', depts.length);
			console.log('✅ Loaded roles:', roleList.length);
		} catch (err) {
			console.error('Failed to load data:', err);
			showToast('Failed to load departments or roles', 'error');
		} finally {
			setLoadingData(false);
		}
	};

	useEffect(() => {
		if (isOpen) {
			loadData();
		}
	}, [isOpen]);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
		setInviteError(null);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSubmitting(true);
		setInviteError(null);

		// Validate phone number
		const phoneRegex = /^\+?[1-9]\d{1,14}$/;
		if (!phoneRegex.test(formData.phoneNumber)) {
			setInviteError('Please enter a valid phone number (e.g., +2348012345678)');
			setIsSubmitting(false);
			return;
		}

		try {
			const result = await inviteLead(formData);

			if (result?.success) {
				setShowSuccess(true);
				showToast('Invitation sent successfully!', 'success');
				setFormData({
					firstName: '',
					lastName: '',
					email: '',
					phoneNumber: '',
					departmentId: '',
					roleId: '',
				});
				onSuccess?.();
				setTimeout(() => {
					setShowSuccess(false);
					onClose();
				}, 2000);
			} else if (result?.error) {
				setInviteError(result.error);
				showToast(result.error, 'error');
			}
		} catch (err: any) {
			console.error('Failed to invite:', err);
			const errorMsg = err.message || 'Failed to send invitation';
			setInviteError(errorMsg);
			showToast(errorMsg, 'error');
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleClose = () => {
		setFormData({
			firstName: '',
			lastName: '',
			email: '',
			phoneNumber: '',
			departmentId: '',
			roleId: '',
		});
		setInviteError(null);
		onClose();
	};

	const handleRoleCreated = () => {
		loadData();
	};

	return (
		<>
			{showSuccess && (
				<div className='fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-110 text-sm'>
					Invitation sent successfully!
				</div>
			)}

			<CreateRoleModal
				isOpen={showCreateRoleModal}
				onClose={() => setShowCreateRoleModal(false)}
				onSuccess={handleRoleCreated}
			/>

			{isOpen && (
				<div className='fixed inset-0 bg-black/50 flex items-center justify-center z-90 backdrop-blur-sm'>
					<div className='bg-white p-6 rounded-lg shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto z-100 border-8 border-gray-200'>
						<div className='border p-6 bg-gray-50 rounded-sm mb-4'>
							<div className='flex items-center mb-4'>
								<Image
									src='/Members.svg'
									alt='Invite Member'
									width={18}
									height={18}
									className='mr-2'
								/>
								<h2 className='text-xl font-bold text-black'>Invite Team Member</h2>
							</div>
							<p className='text-gray-400'>
								Select a role and department, then invite team members.
							</p>
						</div>

						<form onSubmit={handleSubmit}>
							{inviteError && (
								<div className='mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
									<AlertCircle size={16} className='mt-0.5' />
									<div>
										<p className='font-medium'>Invitation Failed</p>
										<p>{inviteError}</p>
										{inviteError.includes('log in again') && (
											<p className='text-xs mt-1'>Please <a href="/login" className="underline">login again</a> and retry.</p>
										)}
									</div>
								</div>
							)}

							<div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
								<div>
									<label className='block text-gray-700 mb-1'>First Name *</label>
									<input
										type='text'
										name='firstName'
										value={formData.firstName}
										onChange={handleChange}
										className='w-full px-3 py-2 border border-gray-300 rounded-md'
										required
										disabled={isSubmitting}
									/>
								</div>
								<div>
									<label className='block text-gray-700 mb-1'>Last Name *</label>
									<input
										type='text'
										name='lastName'
										value={formData.lastName}
										onChange={handleChange}
										className='w-full px-3 py-2 border border-gray-300 rounded-md'
										required
										disabled={isSubmitting}
									/>
								</div>
							</div>

							<div className='mb-4'>
								<label className='block text-gray-700 mb-1'>Email Address *</label>
								<input
									type='email'
									name='email'
									value={formData.email}
									onChange={handleChange}
									placeholder='user@example.com'
									className='w-full px-3 py-2 border border-gray-300 rounded-md'
									required
									disabled={isSubmitting}
								/>
							</div>

							<div className='mb-4'>
								<label className='block text-gray-700 mb-1'>Phone Number *</label>
								<input
									type='tel'
									name='phoneNumber'
									value={formData.phoneNumber}
									onChange={handleChange}
									placeholder='+2348012345678'
									className='w-full px-3 py-2 border border-gray-300 rounded-md'
									required
									disabled={isSubmitting}
								/>
								<p className='text-xs text-gray-400 mt-1'>Include country code (e.g., +234 for Nigeria)</p>
							</div>

							{/* Department Dropdown */}
							<div className='mb-4'>
								<label className='block text-gray-700 mb-1'>Department *</label>
								<select
									name='departmentId'
									value={formData.departmentId}
									onChange={handleChange}
									className='w-full px-3 py-2 border border-gray-300 rounded-md'
									required
									disabled={isSubmitting || loadingData}
								>
									<option value=''>Select Department</option>
									{loadingData ? (
										<option disabled>Loading departments...</option>
									) : (
										departments.map((dept) => (
											<option key={dept.id} value={dept.id}>{dept.name}</option>
										))
									)}
								</select>
							</div>

							{/* Role Dropdown */}
							<div className='mb-4'>
								<div className='flex justify-between items-center mb-1'>
									<label className='block text-gray-700'>Role *</label>
									<button
										type='button'
										onClick={() => setShowCreateRoleModal(true)}
										className='text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1'
									>
										<Plus size={12} />
										Create New Role
									</button>
								</div>
								<select
									name='roleId'
									value={formData.roleId}
									onChange={handleChange}
									className='w-full px-3 py-2 border border-gray-300 rounded-md'
									required
									disabled={isSubmitting || loadingData}
								>
									<option value=''>Select Role</option>
									{loadingData ? (
										<option disabled>Loading roles...</option>
									) : (
										roles.map((role) => (
											<option key={role.id} value={role.id}>
												{role.name} {role.name === 'MANAGEMENT' ? '(Admin Access)' : role.name === 'TEAM_LEAD' ? '(Staff Access)' : ''}
											</option>
										))
									)}
								</select>
								{roles.length === 0 && !loadingData && (
									<p className='text-xs text-amber-600 mt-1'>
										No roles found. Click "Create New Role" to add one.
									</p>
								)}
							</div>

							{loadingData && (
								<div className='mb-4 p-3 bg-blue-50 text-blue-700 rounded-md text-sm flex items-center gap-2'>
									<Loader2 className='animate-spin' size={16} />
									Loading...
								</div>
							)}

							<div className='flex justify-end gap-3 pt-4 border-t'>
								<button
									type='button'
									onClick={handleClose}
									className='px-4 py-2 border-gray-300 text-gray-700 border-2 rounded-lg'
									disabled={isSubmitting}
								>
									Cancel
								</button>
								<button
									type='submit'
									className='px-4 py-2 bg-black text-white rounded-lg disabled:opacity-50 flex items-center gap-2'
									disabled={isSubmitting || loadingData || !formData.departmentId || !formData.roleId}
								>
									{isSubmitting ? (
										<><Loader2 className='animate-spin h-4 w-4' /> Sending...</>
									) : (
										'Send Invitation'
									)}
								</button>
							</div>
						</form>
					</div>
				</div>
			)}
		</>
	);
};

export default InviteLead;