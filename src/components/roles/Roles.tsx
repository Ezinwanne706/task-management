/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
	Plus,
	ShieldCheck,
	UserPlus,
	Building2,
	FolderPlus,
	Trash2,
	Eye,
	UserCog,
	CheckCircle2,
	ArrowRight,
	Edit3,
	ChevronLeft,
	Lock,
	Unlock,
	Loader2,
	AlertTriangle,
	X,
	Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

interface Permission {
	id: string;
	label: string;
	description: string;
	icon: React.ReactNode;
	category?: string;
}

interface Role {
	id: string;
	name: string;
	createdBy?: string;
	createdAt?: string;
	permissions?: string[];
	status?: string;
	organizationId?: string;
}

// Mock data for when API fails
const MOCK_ROLES: Role[] = [
	{
		id: '1',
		name: 'MANAGEMENT',
		createdAt: '2026-04-15T10:00:00.000Z',
		status: 'ACTIVE',
	},
	{
		id: '2',
		name: 'TEAM_LEAD',
		createdAt: '2026-04-14T10:00:00.000Z',
		status: 'ACTIVE',
	},
	{
		id: '3',
		name: 'DEVELOPER',
		createdAt: '2026-04-13T10:00:00.000Z',
		status: 'ACTIVE',
	},
];

// Complete permissions list from backend (validated)
const PERMISSIONS: Permission[] = [
	// User Management
	{
		id: 'CAN_SUSPEND_USER',
		label: 'Suspend User',
		description: 'Suspend user accounts.',
		icon: (
			<UserCog
				size={20}
				className='text-red-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_DELETE_USER',
		label: 'Delete User',
		description: 'Permanently delete user accounts.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_INVITE_USER',
		label: 'Invite User',
		description: 'Send invitations to new team members.',
		icon: (
			<UserPlus
				size={20}
				className='text-green-500'
			/>
		),
		category: 'User Management',
	},
	{
		id: 'CAN_ADD_USER_TO_ROLE',
		label: 'Add User to Role',
		description: 'Assign users to specific roles.',
		icon: (
			<UserCog
				size={20}
				className='text-purple-500'
			/>
		),
		category: 'User Management',
	},
	// Role Management
	{
		id: 'CAN_CREATE_ROLE',
		label: 'Create Roles',
		description: 'Define new roles and permission sets.',
		icon: (
			<ShieldCheck
				size={20}
				className='text-blue-500'
			/>
		),
		category: 'Role Management',
	},
	{
		id: 'CAN_UPDATE_ROLE',
		label: 'Update Roles',
		description: 'Modify existing role permissions.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'Role Management',
	},
	{
		id: 'CAN_DELETE_ROLE',
		label: 'Delete Roles',
		description: 'Remove existing roles from the system.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Role Management',
	},
	// Organization Management
	{
		id: 'CAN_CREATE_ORGANIZATION',
		label: 'Create Organization',
		description: 'Create new organizations within the platform.',
		icon: (
			<Building2
				size={20}
				className='text-blue-500'
			/>
		),
		category: 'Organization',
	},
	{
		id: 'CAN_DELETE_ORGANIZATION',
		label: 'Delete Organization',
		description: 'Remove organizations from the platform.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Organization',
	},
	// Project Management
	{
		id: 'CAN_CREATE_PROJECT',
		label: 'Create Projects',
		description: 'Initiate new projects and workspaces.',
		icon: (
			<FolderPlus
				size={20}
				className='text-green-500'
			/>
		),
		category: 'Project',
	},
	{
		id: 'CAN_UPDATE_PROJECT',
		label: 'Update Projects',
		description: 'Modify project details and settings.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'Project',
	},
	{
		id: 'CAN_DELETE_PROJECT',
		label: 'Delete Projects',
		description: 'Remove projects from the workspace.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Project',
	},
	{
		id: 'CAN_UPLOAD_PROJECT_FILE',
		label: 'Upload Files',
		description: 'Upload files to projects.',
		icon: (
			<FolderPlus
				size={20}
				className='text-cyan-500'
			/>
		),
		category: 'Project',
	},
	// Task Management
	{
		id: 'CAN_CREATE_TASK',
		label: 'Create Tasks',
		description: 'Create new tasks within projects.',
		icon: (
			<CheckCircle2
				size={20}
				className='text-teal-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_VIEW_TASK',
		label: 'View Tasks',
		description: 'View task details and progress.',
		icon: (
			<Eye
				size={20}
				className='text-gray-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_EDIT_TASK',
		label: 'Edit Tasks',
		description: 'Modify task details and status.',
		icon: (
			<Edit3
				size={20}
				className='text-amber-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_COMPLETE_TASK',
		label: 'Complete Tasks',
		description: 'Mark tasks as completed.',
		icon: (
			<CheckCircle2
				size={20}
				className='text-emerald-500'
			/>
		),
		category: 'Task',
	},
	{
		id: 'CAN_DELETE_TASK',
		label: 'Delete Tasks',
		description: 'Remove tasks from projects.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Task',
	},
	// Comment Management
	{
		id: 'CAN_CREATE_COMMENT',
		label: 'Create Comments',
		description: 'Add comments to tasks and projects.',
		icon: (
			<Eye
				size={20}
				className='text-gray-500'
			/>
		),
		category: 'Comment',
	},
	// Department Management
	{
		id: 'ASSIGN_LEAD_TO_DEPARTMENT',
		label: 'Assign Lead to Department',
		description: 'Assign team leads to departments.',
		icon: (
			<UserCog
				size={20}
				className='text-purple-500'
			/>
		),
		category: 'Department',
	},
	{
		id: 'CREATE_DEPARTMENT',
		label: 'Create Department',
		description: 'Create new organizational departments.',
		icon: (
			<Building2
				size={20}
				className='text-indigo-500'
			/>
		),
		category: 'Department',
	},
	{
		id: 'DELETE_DEPARTMENT',
		label: 'Delete Department',
		description: 'Remove departments from the organization.',
		icon: (
			<Trash2
				size={20}
				className='text-red-500'
			/>
		),
		category: 'Department',
	},
];

// Delete Confirmation Modal Component
const DeleteConfirmModal = ({
	isOpen,
	onClose,
	onConfirm,
	roleName,
	isDeleting,
}: {
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	roleName: string;
	isDeleting: boolean;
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
							suppressHydrationWarning
						>
							Cancel
						</button>
						<button
							onClick={onConfirm}
							disabled={isDeleting}
							className='flex-1 px-4 py-3 text-sm font-bold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
							suppressHydrationWarning
						>
							{isDeleting ? (
								<Loader2
									className='animate-spin'
									size={18}
								/>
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

const RoleManagement = () => {
	const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
	const [filteredRoles, setFilteredRoles] = useState<Role[]>(MOCK_ROLES);
	const [loading, setLoading] = useState(false);
	const [view, setView] = useState<'table' | 'form'>('table');
	const [name, setName] = useState('');
	const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
	const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
	const [isEditable, setIsEditable] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);
	const [roleToDelete, setRoleToDelete] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [searchQuery, setSearchQuery] = useState('');
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [refreshKey, setRefreshKey] = useState(0);

	// Get organization ID from cookie
	const getOrganizationId = (): string => {
		const orgId = Cookies.get('organizationId');
		return orgId || 'OR-ASK0241SCP0HTF';
	};

	// Helper function to handle API responses that might be empty
	const safeParseResponse = async (
		response: Response,
		defaultData: any = { status: true },
	) => {
		try {
			const text = await response.text();
			if (text && text.trim()) {
				return JSON.parse(text);
			}
			return defaultData;
		} catch (e) {
			console.log('Response parsing failed, using default');
			return defaultData;
		}
	};

	// Fetch roles - using proxy to avoid CORS
	const fetchRoles = useCallback(async () => {
		setLoading(true);
		try {
			const orgId = getOrganizationId();

			if (!orgId) {
				console.warn('No organization ID found, using mock data');
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				setLoading(false);
				return;
			}

			// Use proxy URL
			const timestamp = Date.now();
			const url = `/api/reporting/roles?organizationId=${encodeURIComponent(orgId)}&pageSize=50&_=${timestamp}`;
			console.log('Fetching roles from proxy:', url);

			const response = await fetch(url, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
				},
			});

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data = await response.json();
			console.log('Roles API response:', data);

			if (
				data.status === true &&
				data.data?.roles &&
				data.data.roles.length > 0
			) {
				const mappedRoles = data.data.roles.map((role: any) => ({
					id: role.id,
					name: role.name,
					createdAt: role.dateCreated,
					status: role.status,
					organizationId: role.organizationId,
					createdBy: role.createdBy,
					permissions: role.permissions || [],
				}));
				setRoles(mappedRoles);
				setFilteredRoles(mappedRoles);
			} else {
				// Use mock data if API returns empty
				console.log('No roles from API, using mock data');
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
			}
		} catch (err) {
			console.error('Role Fetch Error:', err);
			// Use mock data on error
			setRoles(MOCK_ROLES);
			setFilteredRoles(MOCK_ROLES);
		} finally {
			setLoading(false);
		}
	}, [refreshKey]);

	useEffect(() => {
		fetchRoles();
	}, [fetchRoles]);

	// Filter roles based on search query
	useEffect(() => {
		if (searchQuery.trim() === '') {
			setFilteredRoles(roles);
		} else {
			const filtered = roles.filter((role) =>
				role.name.toLowerCase().includes(searchQuery.toLowerCase()),
			);
			setFilteredRoles(filtered);
		}
	}, [searchQuery, roles]);

	const handleClearSearch = () => {
		setSearchQuery('');
		setIsSearchOpen(false);
	};

	const forceRefresh = () => {
		setRefreshKey((prev) => prev + 1);
	};

	// Update local role in state immediately after API success
	const updateLocalRole = (
		roleId: string,
		newName: string,
		newPermissions?: string[],
	) => {
		setRoles((prevRoles) =>
			prevRoles.map((role) =>
				role.id === roleId
					? {
							...role,
							name: newName,
							permissions: newPermissions || role.permissions,
						}
					: role,
			),
		);
	};

	const addLocalRole = (newRole: Role) => {
		setRoles((prevRoles) => [newRole, ...prevRoles]);
	};

	const removeLocalRole = (roleId: string) => {
		setRoles((prevRoles) => prevRoles.filter((role) => role.id !== roleId));
	};

	const handleSaveRole = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSaving(true);
		const token = Cookies.get('accessToken');
		const orgId = getOrganizationId();

		try {
			if (editingRoleId) {
				const originalRoleData = roles.find((r) => r.id === editingRoleId);

				// Update role name if changed
				if (originalRoleData?.name !== name) {
					const updateResponse = await fetch(
						'/api/auth/UserManagement/role/update-role',
						{
							method: 'PUT',
							headers: {
								'Content-Type': 'application/json',
								Authorization: `Bearer ${token}`,
							},
							body: JSON.stringify({
								orgId: orgId,
								roleId: editingRoleId,
								orgName: name,
							}),
						},
					);

					const updateData = await safeParseResponse(updateResponse, {
						status: updateResponse.ok,
					});

					if (updateResponse.status === 401) {
						toast.error('Session expired. Please login again.');
						setTimeout(() => {
							window.location.href = '/login';
						}, 2000);
						return;
					}

					if (!updateData.status && !updateResponse.ok) {
						toast.error(updateData.message || 'Failed to update role name');
						return;
					}

					// Update local state immediately for UI refresh
					updateLocalRole(editingRoleId, name);
				}

				// Handle permissions changes
				const originalPermissions = originalRoleData?.permissions || [];
				const permissionsToAdd = selectedPermissions.filter(
					(p) => !originalPermissions.includes(p),
				);
				const permissionsToRemove = originalPermissions.filter(
					(p) => !selectedPermissions.includes(p),
				);

				// Add new permissions
				for (const perm of permissionsToAdd) {
					await fetch('/api/auth/UserManagement/role/add-permission', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							Authorization: `Bearer ${token}`,
						},
						body: JSON.stringify({
							roleId: editingRoleId,
							organizationId: orgId,
							permissions: [{ permissionName: perm }],
						}),
					});
				}

				// Remove old permissions
				for (const perm of permissionsToRemove) {
					await fetch('/api/auth/UserManagement/role/remove-permission', {
						method: 'DELETE',
						headers: {
							'Content-Type': 'application/json',
							Authorization: `Bearer ${token}`,
						},
						body: JSON.stringify({
							roleId: editingRoleId,
							organizationId: orgId,
							permissions: [{ permissionName: perm }],
						}),
					});
				}

				toast.success('Role updated successfully');
			} else {
				// Create new role
				const createResponse = await fetch(
					'/api/auth/UserManagement/role/create-role',
					{
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							Authorization: `Bearer ${token}`,
						},
						body: JSON.stringify({
							orgId: orgId,
							name: name.toUpperCase(),
							permissions: selectedPermissions.map((p) => ({
								permissionName: p,
							})),
						}),
					},
				);

				if (createResponse.status === 401) {
					toast.error('Session expired. Please login again.');
					setTimeout(() => {
						window.location.href = '/login';
					}, 2000);
					return;
				}

				const createData = await createResponse.json();
				if (!createData.status) {
					toast.error(createData.message || 'Failed to create role');
					return;
				}

				// Add new role to local state immediately
				const newRole: Role = {
					id: createData.data?.id || Date.now().toString(),
					name: name.toUpperCase(),
					createdAt: new Date().toISOString(),
					status: 'ACTIVE',
					permissions: selectedPermissions,
				};
				addLocalRole(newRole);

				toast.success(createData.message || 'Role created successfully');
			}

			resetForm();
			setView('table');
			forceRefresh();
		} catch (err: any) {
			console.error('Save role error:', err);
			toast.error(err.message || 'Failed to save role');
		} finally {
			setIsSaving(false);
		}
	};

	const handleDeleteRole = async () => {
		if (!roleToDelete) return;

		setDeletingRoleId(roleToDelete.id);
		const token = Cookies.get('accessToken');

		try {
			const response = await fetch(
				`/api/auth/UserManagement/role/delete-role/${roleToDelete.id}`,
				{
					method: 'DELETE',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
				},
			);

			if (response.status === 401) {
				toast.error('Session expired. Please login again.');
				setTimeout(() => {
					window.location.href = '/login';
				}, 2000);
				return;
			}

			if (response.status === 403) {
				toast.error(
					'You do not have permission to delete roles. Only organization admins can delete roles.',
				);
				setDeleteModalOpen(false);
				setRoleToDelete(null);
				return;
			}

			if (response.ok || response.status === 204) {
				// Remove role from local state immediately
				removeLocalRole(roleToDelete.id);
				toast.success(`Role "${roleToDelete.name}" deleted successfully!`);
				forceRefresh();
				setDeleteModalOpen(false);
				setRoleToDelete(null);
			} else {
				let errorMessage = 'Failed to delete role';
				try {
					const data = await response.json();
					errorMessage = data.message || errorMessage;
				} catch (e) {
					// If no JSON body, just use default message
				}
				toast.error(errorMessage);
			}
		} catch (err: any) {
			console.error('Delete role error:', err);
			toast.error(err.message || 'Failed to delete role');
		} finally {
			setDeletingRoleId(null);
		}
	};

	const openDeleteModal = (roleId: string, roleName: string) => {
		setRoleToDelete({ id: roleId, name: roleName });
		setDeleteModalOpen(true);
	};

	const handleEdit = (role: Role) => {
		setEditingRoleId(role.id);
		setName(role.name);
		setSelectedPermissions(role.permissions || []);
		setIsEditable(false);
		setView('form');
	};

	const resetForm = () => {
		setName('');
		setSelectedPermissions([]);
		setEditingRoleId(null);
		setIsEditable(true);
	};

	const togglePermission = (id: string) => {
		if (!isEditable) return;
		setSelectedPermissions((prev) =>
			prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
		);
	};

	if (view === 'form') {
		return (
			<div className='max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-in fade-in slide-in-from-bottom-4 duration-500'>
				<div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8'>
					<button
						onClick={() => setView('table')}
						className='flex items-center gap-2 text-gray-500 font-bold hover:text-black transition-colors'
						suppressHydrationWarning
					>
						<ChevronLeft size={20} /> Back to Roles
					</button>
					{editingRoleId && (
						<button
							onClick={() => setIsEditable(!isEditable)}
							className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all text-sm sm:text-base ${
								isEditable
									? 'bg-amber-100 text-amber-700'
									: 'bg-blue-100 text-blue-700'
							}`}
							suppressHydrationWarning
						>
							{isEditable ? <Lock size={16} /> : <Unlock size={16} />}
							{isEditable ? 'Lock for Viewing' : 'Enable Editing'}
						</button>
					)}
				</div>
				<div className='mb-8 sm:mb-10'>
					<h1 className='text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight'>
						{editingRoleId ? `Manage: ${name}` : 'Create New Role'}
					</h1>
					<p className='text-gray-500 mt-2 font-medium text-sm sm:text-base'>
						{isEditable
							? 'Define the abilities for this user role.'
							: 'Viewing current role abilities (Locked).'}
					</p>
				</div>
				<form
					onSubmit={handleSaveRole}
					className='space-y-6 sm:space-y-8'
				>
					<div className='bg-white p-4 sm:p-8 border border-gray-200 rounded-2xl sm:rounded-[2.5rem] shadow-sm'>
						<label className='block text-lg sm:text-xl font-bold text-gray-900 mb-4'>
							Role Title
						</label>
						<input
							type='text'
							required
							disabled={!isEditable}
							value={name}
							onChange={(e) => setName(e.target.value)}
							placeholder='e.g. Management, Team Lead'
							className={`w-full max-w-md px-4 sm:px-6 py-3 sm:py-4 border rounded-xl sm:rounded-2xl outline-none transition-all font-bold text-sm sm:text-base ${
								isEditable
									? 'bg-gray-50 border-gray-100 focus:ring-4 focus:ring-blue-50 focus:bg-white text-gray-900 placeholder:text-gray-400'
									: 'bg-gray-100 border-transparent cursor-not-allowed text-gray-500'
							}`}
							suppressHydrationWarning
						/>
					</div>

					<div className='bg-white p-4 sm:p-8 border border-gray-200 rounded-2xl sm:rounded-[2.5rem] shadow-sm overflow-x-auto'>
						<h3 className='text-lg sm:text-xl font-bold text-gray-900 mb-6'>
							Permissions
						</h3>
						{[
							'User Management',
							'Role Management',
							'Organization',
							'Project',
							'Task',
							'Comment',
							'Department',
						].map((category) => {
							const categoryPermissions = PERMISSIONS.filter(
								(p) => p.category === category,
							);
							if (categoryPermissions.length === 0) return null;
							return (
								<div
									key={category}
									className='mb-8 last:mb-0'
								>
									<h4 className='text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2'>
										{category} Permissions
									</h4>
									<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4'>
										{categoryPermissions.map((perm) => {
											const isSelected = selectedPermissions.includes(perm.id);
											return (
												<div
													key={perm.id}
													onClick={() => togglePermission(perm.id)}
													className={`p-4 sm:p-6 rounded-xl sm:rounded-4xl border-2 transition-all cursor-pointer ${
														isSelected
															? 'border-black bg-gray-50'
															: 'border-gray-50 bg-white'
													} ${isEditable ? 'hover:border-gray-200' : 'cursor-default opacity-80'}`}
												>
													<div className='flex justify-between items-start mb-3 sm:mb-4'>
														<div className='p-2 sm:p-3 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100'>
															{perm.icon}
														</div>
														{isSelected && (
															<CheckCircle2
																size={18}
																className='text-black sm:w-5.5 sm:h-5.5'
															/>
														)}
													</div>
													<h4 className='font-bold text-gray-900 text-sm sm:text-base'>
														{perm.label}
													</h4>
													<p className='text-[10px] sm:text-xs text-gray-400 mt-1 font-medium leading-relaxed'>
														{perm.description}
													</p>
												</div>
											);
										})}
									</div>
								</div>
							);
						})}
					</div>

					<div className='flex justify-end gap-3 sm:gap-4'>
						<button
							type='button'
							onClick={() => setView('table')}
							className='px-6 sm:px-8 py-3 sm:py-4 font-bold text-gray-400 text-sm sm:text-base'
							suppressHydrationWarning
						>
							Discard
						</button>
						{isEditable && (
							<button
								type='submit'
								disabled={isSaving}
								className='px-8 sm:px-10 py-3 sm:py-4 bg-black text-white rounded-xl sm:rounded-2xl font-bold flex items-center gap-2 shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:bg-gray-400 text-sm sm:text-base'
								suppressHydrationWarning
							>
								{isSaving ? (
									<Loader2
										className='animate-spin'
										size={18}
									/>
								) : editingRoleId ? (
									'Update Role'
								) : (
									'Save Role'
								)}
								{!isSaving && (
									<ArrowRight
										size={18}
										className='sm:w-5 sm:h-5'
									/>
								)}
							</button>
						)}
					</div>
				</form>
			</div>
		);
	}

	// TABLE VIEW - Responsive with Search/Filter
	return (
		<div className='max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 font-sans animate-in fade-in duration-500'>
			<DeleteConfirmModal
				isOpen={deleteModalOpen}
				onClose={() => {
					setDeleteModalOpen(false);
					setRoleToDelete(null);
				}}
				onConfirm={handleDeleteRole}
				roleName={roleToDelete?.name || ''}
				isDeleting={deletingRoleId !== null}
			/>

			<div className='flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-6 sm:mb-8'>
				<div>
					<h1 className='text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight'>
						Roles
					</h1>
					<p className='text-xs sm:text-sm text-gray-500 mt-2 font-medium'>
						Overview of created organizational roles.
					</p>
				</div>
				<div className='flex items-center gap-3 w-full sm:w-auto'>
					<div className='relative flex-1 sm:flex-initial'>
						{isSearchOpen ? (
							<div className='flex items-center gap-2'>
								<div className='relative'>
									<Search
										size={18}
										className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400'
									/>
									<input
										type='text'
										placeholder='Search roles...'
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className='w-full sm:w-64 pl-10 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
										autoFocus
										suppressHydrationWarning
									/>
									{searchQuery && (
										<button
											onClick={handleClearSearch}
											className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600'
											suppressHydrationWarning
										>
											<X size={14} />
										</button>
									)}
								</div>
								<button
									onClick={() => setIsSearchOpen(false)}
									className='text-sm text-gray-500 hover:text-gray-700'
									suppressHydrationWarning
								>
									Cancel
								</button>
							</div>
						) : (
							<button
								onClick={() => setIsSearchOpen(true)}
								className='flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors'
								suppressHydrationWarning
							>
								<Search size={16} /> Filter
							</button>
						)}
					</div>
					<button
						onClick={() => {
							resetForm();
							setView('form');
						}}
						className='flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 bg-black text-white rounded-xl font-bold hover:bg-zinc-800 transition-all shadow-md active:scale-95 text-sm whitespace-nowrap'
						suppressHydrationWarning
					>
						<Plus
							size={16}
							className='sm:w-5 sm:h-5'
						/>{' '}
						Create New Role
					</button>
				</div>
			</div>

			{searchQuery && (
				<div className='mb-4 text-sm text-gray-500'>
					Found {filteredRoles.length} role
					{filteredRoles.length !== 1 ? 's' : ''} matching "{searchQuery}"
				</div>
			)}

			<div className='bg-white border border-gray-200 rounded-2xl sm:rounded-[2.5rem] overflow-x-auto shadow-sm'>
				<table className='w-full min-w-125 text-left'>
					<thead>
						<tr className='text-[10px] sm:text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100'>
							<th className='px-4 sm:px-10 py-4 sm:py-6'>Role Name</th>
							<th className='px-4 sm:px-10 py-4 sm:py-6'>Created At</th>
							<th className='px-4 sm:px-10 py-4 sm:py-6'>Status</th>
							<th className='px-4 sm:px-10 py-4 sm:py-6 text-right'>Actions</th>
						</tr>
					</thead>
					<tbody className='divide-y divide-gray-50'>
						{filteredRoles.length > 0 ? (
							filteredRoles.map((role) => (
								<tr
									key={role.id}
									className='hover:bg-gray-50/50 transition-colors'
								>
									<td className='px-4 sm:px-10 py-4 sm:py-6'>
										<span className='font-bold text-gray-900 text-sm sm:text-base'>
											{role.name}
										</span>
									</td>
									<td className='px-4 sm:px-10 py-4 sm:py-6 text-xs sm:text-sm font-semibold text-gray-600'>
										{role.createdAt
											? new Date(role.createdAt).toLocaleDateString('en-US', {
													year: 'numeric',
													month: 'short',
													day: 'numeric',
												})
											: 'N/A'}
									</td>
									<td className='px-4 sm:px-10 py-4 sm:py-6'>
										<span
											className={`text-[8px] sm:text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${
												role.status?.toLowerCase() === 'active' ||
												role.status === 'SUCCESSFUL'
													? 'bg-green-50 text-green-600'
													: 'bg-gray-100 text-gray-500'
											}`}
										>
											{role.status || 'ACTIVE'}
										</span>
									</td>
									<td className='px-4 sm:px-10 py-4 sm:py-6'>
										<div className='flex justify-end gap-2'>
											<button
												onClick={() => handleEdit(role)}
												className='p-1.5 sm:p-2.5 text-gray-400 hover:text-black hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-100 rounded-lg sm:rounded-xl transition-all'
												aria-label='Edit role'
												suppressHydrationWarning
											>
												<Edit3
													size={16}
													className='sm:w-4.5 sm:h-4.5'
												/>
											</button>
											<button
												onClick={() => openDeleteModal(role.id, role.name)}
												disabled={deletingRoleId === role.id}
												className='p-1.5 sm:p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 rounded-lg sm:rounded-xl transition-all disabled:opacity-50'
												aria-label='Delete role'
												suppressHydrationWarning
											>
												{deletingRoleId === role.id ? (
													<Loader2
														className='animate-spin'
														size={16}
													/>
												) : (
													<Trash2
														size={16}
														className='sm:w-4.5 sm:h-4.5'
													/>
												)}
											</button>
										</div>
									</td>
								</tr>
							))
						) : (
							<tr>
								<td
									colSpan={4}
									className='px-4 sm:px-10 py-12 sm:py-20 text-center text-gray-400 font-bold italic text-sm sm:text-base'
								>
									{searchQuery
										? `No roles found matching "${searchQuery}"`
										: 'No roles found. Click "Create New Role" to add one.'}
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>

			<div className='mt-4 text-xs sm:text-sm text-gray-400 px-2'>
				Total roles: {filteredRoles.length}
				{searchQuery && filteredRoles.length !== roles.length && (
					<span className='text-gray-400'>
						{' '}
						(filtered from {roles.length} total)
					</span>
				)}
			</div>
		</div>
	);
};

export default RoleManagement;
