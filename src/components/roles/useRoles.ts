// src/components/roles/useRoles.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { useMutation, useQuery } from "@tanstack/react-query";
import { updateRoleAction } from "@/actions/roles/updateRoleAction";
import { deleteRoleAction } from "@/actions/roles/deleteRoleAction";
import { addPermissions } from "@/actions/roles/addPermissionsAction";
import { removePermissions } from "@/actions/roles/removePermissionsAction";
import { getRoleById } from "@/actions/roles/getRoleById";
import { Role, ViewType } from "@/components/roles/types";
import { PERMISSIONS } from "./constants";
import { useToast } from "@/components/ui/toast";

export const useRoles = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<ViewType>("table");
  const [name, setName] = useState("");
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
  const [originalPermissions, setOriginalPermissions] = useState<string[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  const { showToast } = useToast();

  const { data: roleData } = useQuery({
    queryKey: ["role", editingRoleId],
    queryFn: () => getRoleById(editingRoleId!),
    enabled: !!editingRoleId,
  });

  useEffect(() => {
    if (roleData?.permissions) {
      const permIds = roleData.permissions.map((p: any) =>
        typeof p === "string" ? p : p.name || p.id,
      );
      setSelectedPermissions(permIds);
      setOriginalPermissions(permIds);
    }
  }, [roleData]);

  const getOrganizationId = (): string | undefined => {
    try {
      return Cookies.get("organizationId") || undefined;
    } catch {
      return undefined;
    }
  };

  const getToken = (): string => {
    try {
      return Cookies.get("accessToken") || "";
    } catch {
      return "";
    }
  };

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const orgId = getOrganizationId();
      const BASE_URL = process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL;

      if (!token) {
        setRoles([]);
        setFilteredRoles([]);
        setTotalItems(0);
        toast.error("Session expired. Please login again.");
        return;
      }

      if (!BASE_URL) {
        setRoles([]);
        setFilteredRoles([]);
        setTotalItems(0);
        toast.error("Reporting API is not configured.");
        return;
      }

      const queryParams = new URLSearchParams({
        currentPage: String(currentPage),
        pageSize: String(pageSize),
      });

      if (searchQuery.trim()) {
        queryParams.append("search", searchQuery.trim());
      }
      if (orgId) {
        queryParams.append("organizationId", orgId);
      }

      const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/roles?${queryParams.toString()}`;

      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        setRoles([]);
        setFilteredRoles([]);
        setTotalItems(0);
        toast.error("Session expired. Please login again.");
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to load roles (${response.status})`);
      }

      const data = await response.json();

      let rolesArray: any[] = [];
      let total = 0;

      if (data?.status === true && Array.isArray(data?.data?.roles)) {
        rolesArray = data.data.roles;
        total = data.data?.total ?? rolesArray.length;
      } else if (Array.isArray(data?.data)) {
        rolesArray = data.data;
        total = data.total ?? data.data.length;
      } else if (Array.isArray(data)) {
        rolesArray = data;
        total = data.length;
      } else if (Array.isArray(data?.roles)) {
        rolesArray = data.roles;
        total = data.total ?? data.roles.length;
      }

      const mappedRoles: Role[] = rolesArray.map((role: any) => ({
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
      setTotalItems(total);
    } catch (err: any) {
      setRoles([]);
      setFilteredRoles([]);
      setTotalItems(0);
      toast.error(err?.message || "Failed to load roles.");
    } finally {
      setLoading(false);
    }
  }, [refreshKey, currentPage, searchQuery, pageSize]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const forceRefresh = () => setRefreshKey((prev) => prev + 1);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const toggleAllInCategory = (category: string) => {
    if (!isEditable) return;

    const categoryPermissions = PERMISSIONS.filter(
      (p) => p.category === category,
    ).map((p) => p.id);

    const allSelected = categoryPermissions.every((id) =>
      selectedPermissions.includes(id),
    );

    if (allSelected) {
      setSelectedPermissions((prev) =>
        prev.filter((id) => !categoryPermissions.includes(id)),
      );
    } else {
      setSelectedPermissions((prev) => {
        const next = new Set(prev);
        categoryPermissions.forEach((id) => next.add(id));
        return Array.from(next);
      });
    }
  };

  const updateLocalRole = (roleId: string, newName: string) => {
    const updated = roles.map((role) =>
      role.id === roleId ? { ...role, name: newName.toUpperCase() } : role,
    );
    setRoles(updated);
    setFilteredRoles(updated);
  };

  const addLocalRole = (newRole: Role) => {
    const updated = [newRole, ...roles];
    setRoles(updated);
    setFilteredRoles(updated);
    setTotalItems((prev) => prev + 1);
  };

  const removeLocalRole = (roleId: string) => {
    const updated = roles.filter((role) => role.id !== roleId);
    setRoles(updated);
    setFilteredRoles(updated);
    setTotalItems((prev) => Math.max(0, prev - 1));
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
        showToast("Role updated successfully!", "success");
        forceRefresh();
      } else {
        toast.error(result?.message || "Failed to update role");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update role");
    }
  };

  const handleDeleteRole = async () => {
    if (!roleToDelete) return;

    setDeletingRoleId(roleToDelete.id);

    try {
      const result = await deleteRoleAction(roleToDelete.id);

      if (result?.success || result?.status === true) {
        removeLocalRole(roleToDelete.id);
        showToast("Role deleted successfully!", "success");
        forceRefresh();
        setDeleteModalOpen(false);
        setRoleToDelete(null);
      } else {
        toast.error(result?.message || "Failed to delete role");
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

  const handleEdit = (role: Role) => {
    setEditingRoleId(role.id);
    setName(role.name);

    const permIds = (role.permissions || []).map((p: any) =>
      typeof p === "string" ? p : p.name || p.id,
    );

    setSelectedPermissions(permIds);
    setOriginalPermissions(permIds);
    setIsEditable(false);
    setView("form");
  };

  const resetForm = () => {
    setName("");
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

    if (!name.trim()) {
      toast.error("Please enter a role name");
      setIsSaving(false);
      return;
    }

    if (selectedPermissions.length === 0) {
      toast.error("Please select at least one permission for the role");
      setIsSaving(false);
      return;
    }

    if (!BASE_URL) {
      toast.error("API base URL not configured");
      setIsSaving(false);
      return;
    }

    if (!token) {
      toast.error("Authentication token not found. Please login again.");
      setIsSaving(false);
      return;
    }

    if (!orgId) {
      toast.error("Organization ID not found");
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

      const createResponse = await fetch(
        `${BASE_URL.replace(/\/+$/, "")}/api/v1/UserManagement/role/create-role`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(requestBody),
        },
      );

      if (createResponse.status === 401) {
        toast.error("Session expired. Please login again.");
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

      const responseText = await createResponse.text();
      if (!responseText) {
        toast.error("Server returned empty response");
        setIsSaving(false);
        return;
      }

      let createData: any;
      try {
        createData = JSON.parse(responseText);
      } catch {
        toast.error("Invalid server response format");
        setIsSaving(false);
        return;
      }

      if (!createData.status) {
        toast.error(createData.message || "Failed to create role");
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
        status: "ACTIVE",
        permissions: selectedPermissions,
      };

      addLocalRole(newRole);
      showToast("Role created successfully", "success");
      resetForm();
      setView("table");
      forceRefresh();
    } catch (err: any) {
      toast.error(
        err.message ||
          "Failed to create role. Please check your network connection.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRoleId) {
      await handleUpdateRole(name);
    } else {
      await handleCreateRole(e);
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
    if (!organizationId) {
      toast.error("Organization ID not found");
      return;
    }

    try {
      if (permissionsToAdd.length) {
        await addPermissionsMutation({
          roleId: editingRoleId,
          permissions: permissionsToAdd,
          organizationId,
        });
      }
      if (permissionsToRemove.length) {
        await removePermissionsMutation({
          roleId: editingRoleId,
          permissions: permissionsToRemove,
          organizationId,
        });
      }

      setOriginalPermissions(chosenPermissions);
      toast.success("Permissions updated successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to update permissions");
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