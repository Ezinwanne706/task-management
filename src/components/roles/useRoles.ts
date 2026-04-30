/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/roles/useRoles.ts

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { updateRole } from '@/actions/roles/updateRole';
import { deleteRoleAction } from '@/actions/roles/deleteRoleAction';   // ← Fixed import

import { Role, ViewType } from './types';
import { MOCK_ROLES } from './constants';

export const useRoles = () => {
	const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
	const [filteredRoles, setFilteredRoles] = useState<Role[]>(MOCK_ROLES);
	const [loading, setLoading] = useState(false);
	const [view, setView] = useState<ViewType>('table');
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

	const getOrganizationId = (): string => {
		const orgId = Cookies.get('organizationId');
		return orgId || 'O-8MK40T3K62';
	};

	const getToken = (): string => {
		return Cookies.get('accessToken') || '';
	};

	const fetchRoles = useCallback(async () => {
		setLoading(true);
		try {
			const token = getToken();
			if (!token) {
				console.warn('No access token found, using mock data');
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				return;
			}

			const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
			if (!BASE_URL) {
				console.warn('Reporting API base URL not configured, using mock data');
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				return;
			}

			const endpoint = `${BASE_URL}/api/v1/roles`;
			const response = await fetch(endpoint, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok)
				throw new Error(`HTTP error! status: ${response.status}`);

			const data = await response.json();
			let rolesArray: any[] = [];

			if (data?.status === true && data?.data?.roles && Array.isArray(data.data.roles)) {
				rolesArray = data.data.roles;
			} else if (data?.data && Array.isArray(data.data)) {
				rolesArray = data.data;
			} else if (Array.isArray(data)) {
				rolesArray = data;
			}

			if (rolesArray.length > 0) {
				const mappedRoles = rolesArray.map((role: any) => ({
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
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
			}
		} catch (err) {
			console.error('Role Fetch Error:', err);
			setRoles(MOCK_ROLES);
			setFilteredRoles(MOCK_ROLES);
			toast.error('Failed to load roles. Using demo data.');
		} finally {
			setLoading(false);
		}
	}, [refreshKey]);

	useEffect(() => {
		fetchRoles();
	}, [fetchRoles]);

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

	const forceRefresh = () => setRefreshKey((prev) => prev + 1);

	const updateLocalRole = (roleId: string, newName: string) => {
		const updatedRoles = roles.map((role) =>
			role.id === roleId ? { ...role, name: newName.toUpperCase() } : role,
		);
		setRoles(updatedRoles);
		setFilteredRoles(updatedRoles);
	};

	const addLocalRole = (newRole: Role) => {
		const updatedRoles = [newRole, ...roles];
		setRoles(updatedRoles);
		setFilteredRoles(updatedRoles);
	};

	const removeLocalRole = (roleId: string) => {
		const updatedRoles = roles.filter((role) => role.id !== roleId);
		setRoles(updatedRoles);
		setFilteredRoles(updatedRoles);
	};

	const handleUpdateRole = async (roleId: string, newName: string) => {
		setIsSaving(true);
		try {
			console.log('✏️ Updating role:', roleId, 'to:', newName);
			
			const result = await updateRole({ roleId, name: newName });
			
			if (result && (result.status === true || result.statusCode === 200)) {
				setRoles((prevRoles) =>
					prevRoles.map((role) =>
						role.id === roleId ? { ...role, name: newName.toUpperCase() } : role
					)
				);
				setFilteredRoles((prevRoles) =>
					prevRoles.map((role) =>
						role.id === roleId ? { ...role, name: newName.toUpperCase() } : role
					)
				);
				toast.success(`Role name updated to "${newName.toUpperCase()}"`);
				forceRefresh();
				return true;
			}
			toast.error(result?.message || 'Failed to update role name');
			return false;
		} catch (err: any) {
			console.error('Update role error:', err);
			toast.error(err.message || 'Failed to update role name');
			return false;
		} finally {
			setIsSaving(false);
		}
	};

	const handleDeleteRole = async () => {
		if (!roleToDelete) return;

		setDeletingRoleId(roleToDelete.id);

		try {
			console.log('🗑️ Deleting role:', roleToDelete.id);

			const result = await deleteRoleAction(roleToDelete.id);

			console.log('📡 Delete response:', result);

			if (result?.success || result?.status === true) {
				removeLocalRole(roleToDelete.id);
				toast.success(result.message || `Role "${roleToDelete.name}" deleted successfully!`);
				forceRefresh();
				setDeleteModalOpen(false);
				setRoleToDelete(null);
			} else {
				toast.error(result?.message || 'Failed to delete role');
			}
		} catch (err: any) {
			console.error('Delete role error:', err);
			toast.error(err.message || 'Failed to delete role');
		} finally {
			setDeletingRoleId(null);
		}
	};

	const openDeleteModal = (
		e: React.MouseEvent,
		roleId: string,
		roleName: string,
	) => {
		e.preventDefault();
		e.stopPropagation();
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

	const handleCreateRole = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsSaving(true);
		const token = getToken();
		const orgId = getOrganizationId();
		const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;

		try {
			const createResponse = await fetch(
				`${BASE_URL}/api/v1/UserManagement/role/create-role`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify({
						orgId,
						name: name.toUpperCase(),
						permissions: selectedPermissions.map((p) => ({
							permissionName: p,
						})),
					}),
				},
			);

			if (createResponse.status === 401) {
				toast.error('Session expired. Please login again.');
				setTimeout(() => (window.location.href = '/login'), 2000);
				return;
			}

			const createData = await createResponse.json();
			if (!createData.status) {
				toast.error(createData.message || 'Failed to create role');
				return;
			}

			const newRole: Role = {
				id: createData.data?.id || Date.now().toString(),
				name: name.toUpperCase(),
				createdAt: new Date().toISOString(),
				status: 'ACTIVE',
				permissions: selectedPermissions,
			};

			addLocalRole(newRole);
			toast.success(createData.message || 'Role created successfully');
			resetForm();
			setView('table');
			forceRefresh();
		} catch (err: any) {
			toast.error(err.message || 'Failed to create role');
		} finally {
			setIsSaving(false);
		}
	};

	const handleSaveRole = async (e: React.FormEvent) => {
		e.preventDefault();
		if (editingRoleId) {
			setIsSaving(true);
			try {
				const nameUpdateResult = await handleUpdateRole(editingRoleId, name);
				
				if (nameUpdateResult) {
					resetForm();
					setView('table');
				}
			} catch (err: any) {
				console.error('Save role error:', err);
				toast.error(err.message || 'Failed to save role changes');
			} finally {
				setIsSaving(false);
			}
		} else {
			await handleCreateRole(e);
		}
	};

	return {
		roles,
		filteredRoles,
		loading,
		view,
		name,
		selectedPermissions,
		editingRoleId,
		isEditable,
		isSaving,
		deletingRoleId,
		deleteModalOpen,
		roleToDelete,
		searchQuery,
		isSearchOpen,
		setView,
		setName,
		setIsEditable,
		setSearchQuery,
		setIsSearchOpen,
		handleSaveRole,
		handleDeleteRole,
		openDeleteModal,
		handleEdit,
		resetForm,
		togglePermission,
		forceRefresh,
		setDeleteModalOpen,
		setRoleToDelete,
	};
};