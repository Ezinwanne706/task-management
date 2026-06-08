/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/roles/useRoles.ts

import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { updateRoleAction } from '@/actions/roles/updateRoleAction';
import { deleteRoleAction } from '@/actions/roles/deleteRoleAction';
import { Role, ViewType } from './types';
import { MOCK_ROLES, PERMISSIONS, PERMISSION_CATEGORIES } from './constants';
import { useToast } from '../ui/toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { addPermissions } from '@/actions/roles/addPermissionsAction';
import { removePermissions } from '@/actions/roles/removePermissionsAction';
import { getRoleById } from '@/actions/roles/getRoleById';

export const useRoles = () => {
	const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
	const [filteredRoles, setFilteredRoles] = useState<Role[]>(MOCK_ROLES);
	const [loading, setLoading] = useState(false);
	const [view, setView] = useState<ViewType>('table');
	const [name, setName] = useState('');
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
	const [originalPermissions, setOriginalPermissions] = useState<string[]>([]);

	// Pagination state
	const [currentPage, setCurrentPage] = useState(1);
	const [totalItems, setTotalItems] = useState(0);
	const pageSize = 10;

	const { showToast } = useToast();

	// Fetch full role details when editing
	const { data: roleData } = useQuery({
		queryKey: ['role', editingRoleId],
		queryFn: () => getRoleById(editingRoleId!),
		enabled: !!editingRoleId,
	});

	const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

	useEffect(() => {
		if (roleData?.permissions) {
			const permIds = roleData.permissions.map((p: any) =>
				typeof p === 'string' ? p : p.name || p.id,
			);
			setSelectedPermissions(permIds);
			setOriginalPermissions(permIds);
		}
	}, [roleData]);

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
			const orgId = getOrganizationId();

			if (!token) {
				console.warn('No access token found, using mock data');
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				setTotalItems(MOCK_ROLES.length);
				return;
			}

			const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
			if (!BASE_URL) {
				console.warn('Reporting API base URL not configured, using mock data');
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				setTotalItems(MOCK_ROLES.length);
				return;
			}

			// Build URL with pagination and search parameters
			const queryParams = new URLSearchParams({
				currentPage: String(currentPage),
				pageSize: String(pageSize),
			});

			if (searchQuery) {
				queryParams.append('search', searchQuery);
			}

			if (orgId) {
				queryParams.append('organizationId', orgId);
			}

			const endpoint = `${BASE_URL}/api/v1/roles${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
			console.log('📍 Fetching roles from:', endpoint);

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
			console.log('📡 Roles API response:', data);

			let rolesArray: any[] = [];
			let total = 0;

			// Handle different response structures
			if (
				data?.status === true &&
				data?.data?.roles &&
				Array.isArray(data.data.roles)
			) {
				rolesArray = data.data.roles;
				total = data.data?.total || data.data?.roles.length || 0;
			} else if (data?.data && Array.isArray(data.data)) {
				rolesArray = data.data;
				total = data.total || data.data.length || 0;
			} else if (Array.isArray(data)) {
				rolesArray = data;
				total = data.length;
			} else if (data?.roles && Array.isArray(data.roles)) {
				rolesArray = data.roles;
				total = data.total || data.roles.length || 0;
			}

			setTotalItems(total || rolesArray.length);

			if (rolesArray.length > 0) {
				const mappedRoles = rolesArray.map((role: any) => ({
					id: role.id,
					name: role.name,
					createdAt: role.dateCreated || role.createdAt,
					status: role.status,
					organizationId: role.organizationId,
					createdBy: role.createdBy,
					permissions: role.permissions || [],
				}));
				setRoles(mappedRoles);
				setFilteredRoles(mappedRoles);
			} else {
				setRoles([]);
				setFilteredRoles([]);
				if (currentPage === 1 && !searchQuery) {
					setRoles(MOCK_ROLES);
					setFilteredRoles(MOCK_ROLES);
					setTotalItems(MOCK_ROLES.length);
				}
			}
		} catch (err) {
			console.error('Role Fetch Error:', err);
			setRoles(MOCK_ROLES);
			setFilteredRoles(MOCK_ROLES);
			setTotalItems(MOCK_ROLES.length);
			toast.error('Failed to load roles. Using demo data.');
		} finally {
			setLoading(false);
		}
	}, [refreshKey, currentPage, searchQuery, pageSize]);

	// Reset to page 1 when search query changes
	useEffect(() => {
		setCurrentPage(1);
	}, [searchQuery]);

	// Fetch roles when dependencies change
	useEffect(() => {
		fetchRoles();
	}, [fetchRoles]);

	const forceRefresh = () => setRefreshKey((prev) => prev + 1);

	const handlePageChange = (page: number) => {
		setCurrentPage(page);
	};

	// ==================== NEW: Toggle All in Category ====================
	const toggleAllInCategory = (category: string) => {
		if (!isEditable) return;

		const categoryPermissions = PERMISSIONS.filter(
			(p) => p.category === category,
		).map((p) => p.id);

		const allSelected = categoryPermissions.every((id) =>
			selectedPermissions.includes(id),
		);

		if (allSelected) {
			// Deselect all in this category
			setSelectedPermissions((prev) =>
				prev.filter((id) => !categoryPermissions.includes(id)),
			);
		} else {
			// Select all in this category
			setSelectedPermissions((prev) => {
				const newSet = new Set(prev);
				categoryPermissions.forEach((id) => newSet.add(id));
				return Array.from(newSet);
			});
		}
	};

	const updateLocalRole = (roleId: string, newName: string) => {
		const updatedRoles = roles.map((role) =>
			role.id === roleId ? { ...role, name: newName.toUpperCase() } : role,
		);
		setRoles(updatedRoles);
		setFilteredRoles(updatedRoles);
	};

	const addLocalRole = (newRole: Role) => {
		// Add to beginning of current page or refresh
		const updatedRoles = [newRole, ...roles];
		setRoles(updatedRoles);
		setFilteredRoles(updatedRoles);
		// Increase total count
		setTotalItems((prev) => prev + 1);
	};

	const removeLocalRole = (roleId: string) => {
		const updatedRoles = roles.filter((role) => role.id !== roleId);
		setRoles(updatedRoles);
		setFilteredRoles(updatedRoles);
		// Decrease total count
		setTotalItems((prev) => prev - 1);
	};

	const handleUpdateRole = async (newName: string) => {
		if (!editingRoleId) return;

		try {
			const result = await updateRoleAction({
				roleId: editingRoleId,
				orgName: newName,
			});

			if (result?.data || result?.success) {
				updateLocalRole(editingRoleId, newName);
				showToast(`Role updated successfully!`, 'success');
				forceRefresh();
			} else {
				toast.error(result?.message || 'Failed to update role');
			}
		} catch (err: any) {
			toast.error(err.message || 'Failed to update role');
		}
	};

	const handleDeleteRole = async () => {
		if (!roleToDelete) return;

		setDeletingRoleId(roleToDelete.id);

		try {
			const result = await deleteRoleAction(roleToDelete.id);

			if (result?.success || result?.status === true) {
				removeLocalRole(roleToDelete.id);
				showToast('Role deleted successfully!', 'success');
				forceRefresh();
				setDeleteModalOpen(false);
				setRoleToDelete(null);
			} else {
				toast.error(result?.message || 'Failed to delete role');
			}
		} catch (err: any) {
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

		const permIds = (role.permissions || []).map((p: any) =>
			typeof p === 'string' ? p : p.name || p.id,
		);

		setSelectedPermissions(permIds);
		setOriginalPermissions(permIds);
		setIsEditable(false);
		setView('form');
	};

	const resetForm = () => {
		setName('');
		setSelectedPermissions([]);
		setEditingRoleId(null);
		setIsEditable(true);
		setOriginalPermissions([]);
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

		// Validate inputs before sending
		if (!name.trim()) {
			toast.error('Please enter a role name');
			setIsSaving(false);
			return;
		}

		if (selectedPermissions.length === 0) {
			toast.error('Please select at least one permission for the role');
			setIsSaving(false);
			return;
		}

		if (!BASE_URL) {
			toast.error('API base URL not configured');
			setIsSaving(false);
			return;
		}

		if (!token) {
			toast.error('Authentication token not found. Please login again.');
			setIsSaving(false);
			setTimeout(() => (window.location.href = '/login'), 2000);
			return;
		}

		if (!orgId) {
			toast.error('Organization ID not found');
			setIsSaving(false);
			return;
		}

		try {
			const requestBody = {
				orgId,
				name: name.toUpperCase().trim(),
				permissions: selectedPermissions.map((p) => ({
					permissionName: p,
				})),
			};

			console.log('📤 Create Role Request:', {
				url: `${BASE_URL}/api/v1/UserManagement/role/create-role`,
				body: requestBody,
			});

			const createResponse = await fetch(
				`${BASE_URL}/api/v1/UserManagement/role/create-role`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Bearer ${token}`,
					},
					body: JSON.stringify(requestBody),
				},
			);

			console.log('📡 Create Role Response Status:', createResponse.status);

			if (createResponse.status === 401) {
				toast.error('Session expired. Please login again.');
				setTimeout(() => (window.location.href = '/login'), 2000);
				setIsSaving(false);
				return;
			}

			if (createResponse.status === 403) {
				toast.error(
					"You don't have permission to create roles. Please contact your administrator.",
				);
				setIsSaving(false);
				return;
			}

			// Check if response has content before parsing JSON
			const responseText = await createResponse.text();

			if (!responseText) {
				toast.error('Server returned empty response');
				setIsSaving(false);
				return;
			}

			let createData;
			try {
				createData = JSON.parse(responseText);
			} catch (parseError) {
				console.error('Failed to parse response:', responseText);
				toast.error('Invalid server response format');
				setIsSaving(false);
				return;
			}

			if (!createData.status) {
				toast.error(createData.message || 'Failed to create role');
				setIsSaving(false);
				return;
			}

			const newRole: Role = {
				id:
					createData.data?.id ||
					createData.data?.roleId ||
					Date.now().toString(),
				name: name.toUpperCase().trim(),
				createdAt: new Date().toISOString(),
				status: 'ACTIVE',
				permissions: selectedPermissions,
			};

			addLocalRole(newRole);
			showToast('Role created successfully', 'success');
			resetForm();
			setView('table');
			forceRefresh();
		} catch (err: any) {
			console.error('Create role error:', err);
			toast.error(
				err.message ||
					'Failed to create role. Please check your network connection.',
			);
		} finally {
			setIsSaving(false);
		}
	};

	const handleSaveRole = async (e: React.FormEvent) => {
		e.preventDefault();
		if (editingRoleId) {
			// For edit: update role name first
			await handleUpdateRole(name);
			// After successful update, the permissions will be handled separately in RoleManagement component
		} else {
			// For create: handle everything in one go
			await handleCreateRole(e);
		}
	};

	// TanStack Query Mutations for Permissions
	const { mutateAsync: addPermissionsMutation } = useMutation({
		mutationFn: addPermissions,
	});

	const { mutateAsync: removePermissionsMutation } = useMutation({
		mutationFn: removePermissions,
	});

	const handleUpdatePermissions = async (values: {
		permissions: Record<string, boolean>;
	}) => {
		if (!editingRoleId) return;

		const chosenPermissions = Object.entries(values.permissions)
			.filter(([, selected]) => selected)
			.map(([permission]) => permission);

		const permissionsToAdd = chosenPermissions
			.filter((p) => !originalPermissions.includes(p))
			.map((permissionName) => ({ permissionName }));

		const permissionsToRemove = originalPermissions
			.filter((p) => !chosenPermissions.includes(p))
			.map((permissionName) => ({ permissionName }));

		const organizationId = getOrganizationId();
		const roleId = editingRoleId;

		try {
			if (permissionsToAdd.length) {
				await addPermissionsMutation({
					roleId,
					permissions: permissionsToAdd,
					organizationId,
				});
			}
			if (permissionsToRemove.length) {
				await removePermissionsMutation({
					roleId,
					permissions: permissionsToRemove,
					organizationId,
				});
			}

			setOriginalPermissions(chosenPermissions);
			toast.success('Permissions updated successfully');
		} catch (err: any) {
			toast.error(err.message || 'Failed to update permissions');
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
		currentPage,
		totalItems,
		pageSize,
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
		originalPermissions,
		handleUpdatePermissions,
		toggleAllInCategory,
		handlePageChange,
	};
};
