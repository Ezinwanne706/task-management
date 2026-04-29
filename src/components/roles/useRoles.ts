/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
// src/components/roles/useRoles.ts

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { updateRoleAction } from "@/actions/roles/updateRoleAction";
import { deleteRoleAction } from "@/actions/roles/deleteRoleAction";
import { Role, ViewType } from "./types";
import { MOCK_ROLES } from "./constants";
import { useToast } from "../ui/toast";
import { addPermissions } from "@/actions/roles/addPermissionsAction";
import { useMutation, useQuery } from "@tanstack/react-query";
import { removePermissions } from "@/actions/roles/removePermissionsAction";
import { getRoleById } from "@/actions/roles/getRoleById";

export const useRoles = () => {
	const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
	const [filteredRoles, setFilteredRoles] = useState<Role[]>(MOCK_ROLES);
	const [loading, setLoading] = useState(false);
	const [view, setView] = useState<ViewType>("table");
	const [name, setName] = useState("");
	// const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
	const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
	const [isEditable, setIsEditable] = useState(true);
	const [isSaving, setIsSaving] = useState(false);
	const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);
	const [roleToDelete, setRoleToDelete] = useState<{
		id: string;
		name: string;
	} | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [refreshKey, setRefreshKey] = useState(0);
	const { showToast } = useToast();
	const [originalPermissions, setOriginalPermissions] = useState<string[]>([]);
	// When you fetch the role data, initialize selectedPermissions from the response

	const { data: roleData } = useQuery({
		queryKey: ["role", editingRoleId], // <-- was [""], never refetched
		queryFn: () => getRoleById(editingRoleId || ""),
		enabled: !!editingRoleId, // <-- don't run with empty id
	});

	const [selectedPermissions, setSelectedPermissions] = useState(() => {
		// Map the API permissions to the IDs your PERMISSIONS array uses
		return roleData?.permissions?.map((p) => p.name) ?? [];
		// OR if your PERMISSIONS use the API `id` field:
		// return roleData?.permissions?.map((p) => p.id) ?? [];
	});

	// 	const handleEdit = (role: Role) => {
	// 	setEditingRoleId(role.id);
	// 	setName(role.name);
	// 	setSelectedPermissions(role.permissions || []);
	// 	setOriginalPermissions(role.permissions || []);
	// 	setIsEditable(false);
	// 	setView("form");
	// };

	const handleEdit = (role: Role) => {
		setEditingRoleId(role.id);
		setName(role.name);

		// Map to string ids in case role.permissions is an array of objects
		const permIds = (role.permissions || []).map((p: any) =>
			typeof p === "string" ? p : p.name,
		);
		setSelectedPermissions(permIds);
		setOriginalPermissions(permIds);

		setIsEditable(false);
		setView("form");
	};

	useEffect(() => {
		if (roleData?.permissions) {
			const permIds = roleData.permissions.map((p: any) =>
				typeof p === "string" ? p : p.name,
			);
			// eslint-disable-next-line react-hooks/set-state-in-effect
			setSelectedPermissions(permIds);
			setOriginalPermissions(permIds);
		}
	}, [roleData]);

	const getOrganizationId = (): string => {
		const orgId = Cookies.get("organizationId");
		return orgId || "O-8MK40T3K62";
	};

	const getToken = (): string => {
		return Cookies.get("accessToken") || "";
	};

	const fetchRoles = useCallback(async () => {
		setLoading(true);
		try {
			const token = getToken();
			if (!token) {
				console.warn("No access token found, using mock data");
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				return;
			}

			const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;
			if (!BASE_URL) {
				console.warn("Reporting API base URL not configured, using mock data");
				setRoles(MOCK_ROLES);
				setFilteredRoles(MOCK_ROLES);
				return;
			}

			const endpoint = `${BASE_URL}/api/v1/roles`;
			const response = await fetch(endpoint, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
			});

			if (!response.ok)
				throw new Error(`HTTP error! status: ${response.status}`);

			const data = await response.json();
			let rolesArray = [];
			if (
				data?.status === true &&
				data?.data?.roles &&
				Array.isArray(data.data.roles)
			) {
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
			console.error("Role Fetch Error:", err);
			setRoles(MOCK_ROLES);
			setFilteredRoles(MOCK_ROLES);
			toast.error("Failed to load roles. Using demo data.");
		} finally {
			setLoading(false);
		}
	}, [refreshKey]);

	useEffect(() => {
		fetchRoles();
	}, [fetchRoles]);

	useEffect(() => {
		if (searchQuery.trim() === "") {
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
		setRoles((prev) =>
			prev.map((role) =>
				role.id === roleId ? { ...role, name: newName.toUpperCase() } : role,
			),
		);
	};

	const addLocalRole = (newRole: Role) => {
		setRoles((prev) => [newRole, ...prev]);
	};

	const removeLocalRole = (roleId: string) => {
		setRoles((prev) => prev.filter((role) => role.id !== roleId));
	};

	// const handleUpdateRole = async (roleId: string, newName: string) => {
	// 	setIsSaving(true);

	// 	try {
	// 		await updateRoleAction({ roleId, orgName: newName });
	// 		updateLocalRole(roleId, newName); // ✅ update local state immediately
	// 		showToast("Role updated successfully", "success");
	// 		forceRefresh(); // ✅ re-fetch roles list from server
	// 		return true;
	// 	} catch (err: any) {
	// 		toast.error(err.message || "Failed to update role");
	// 		return false;
	// 	} finally {
	// 		setIsSaving(false);
	// 	}
	// };

	const handleUpdateRole = async (newName: string) => {
		if (!editingRoleId) return;
		try {
			const result = await updateRoleAction({
				roleId: editingRoleId,
				orgName: newName,
			});
			if (result.data) {
				updateLocalRole(editingRoleId, newName);
				toast.success(result.message || `Role "${name}" updated successfully!`);
				forceRefresh();
			} else {
				toast.error(result.message || "Failed to delete role");
			}
		} catch (err: any) {
			toast.error(err.message || "Failed to delete role");
		}
	};

	const handleDeleteRole = async () => {
		if (!roleToDelete) return;
		setDeletingRoleId(roleToDelete.id);
		try {
			const result = await deleteRoleAction(roleToDelete.id);
			if (result.success) {
				removeLocalRole(roleToDelete.id);
				toast.success(
					result.message || `Role "${roleToDelete.name}" deleted successfully!`,
				);
				forceRefresh();
				setDeleteModalOpen(false);
				setRoleToDelete(null);
			} else {
				toast.error(result.message || "Failed to delete role");
			}
		} catch (err: any) {
			toast.error(err.message || "Failed to delete role");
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

	const resetForm = () => {
		setName("");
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
					method: "POST",
					headers: {
						"Content-Type": "application/json",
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
				toast.error("Session expired. Please login again.");
				setTimeout(() => (window.location.href = "/login"), 2000);
				return;
			}

			const createData = await createResponse.json();
			if (!createData.status) {
				toast.error(createData.message || "Failed to create role");
				return;
			}

			const newRole: Role = {
				id: createData.data?.id || Date.now().toString(),
				name: name.toUpperCase(),
				createdAt: new Date().toISOString(),
				status: "ACTIVE",
				permissions: selectedPermissions,
			};
			addLocalRole(newRole);
			toast.success(createData.message || "Role created successfully");
			resetForm();
			setView("table");
			forceRefresh();
		} catch (err: any) {
			toast.error(err.message || "Failed to create role");
		} finally {
			setIsSaving(false);
		}
	};

	const { mutateAsync: addPermissionsMutation } = useMutation({
		mutationFn: addPermissions,
	});

	const { mutateAsync: removePermissionsMutation } = useMutation({
		mutationFn: removePermissions,
	});

	const handleUpdatePermissions = async (values: {
		permissions: Record<string, boolean>;
	}) => {
		const rolePermissions = originalPermissions;

		const chosenPermissions = Object.entries(values.permissions)
			.filter(([, selected]) => selected)
			.map(([permission]) => permission);

		const permissionsToAdd = chosenPermissions
			.filter((p) => !rolePermissions.includes(p))
			.map((permissionName) => ({ permissionName }));

		const permissionsToRemove = rolePermissions
			.filter((p) => !chosenPermissions.includes(p))
			.map((permissionName) => ({ permissionName }));

		const organizationId = getOrganizationId();
		const roleId = editingRoleId ?? "";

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
	};

	const handleSaveRole = async (e: React.FormEvent) => {
		e.preventDefault();
		if (editingRoleId) {
			await handleUpdateRole(name);
		} else {
			return await handleCreateRole(e);
		}
	};

	return {
		// State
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
		// Setters
		setView,
		setName,
		setIsEditable,
		setSearchQuery,
		setIsSearchOpen,
		// Handlers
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
		setOriginalPermissions,
		handleUpdatePermissions,
	};
};
