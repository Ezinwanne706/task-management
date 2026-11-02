'use client';

import React from 'react';
import { useRoles } from '@/components/roles/useRoles';
import { RoleTable } from '@/components/roles/RoleTable';
import { RoleForm } from '@/components/roles/RoleForm';
import { DeleteConfirmModal } from '@/components/roles/DeleteConfirmModal';
import toast from 'react-hot-toast';

const RoleManagement = () => {
	const {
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
		setDeleteModalOpen,
		setRoleToDelete,
		handleUpdatePermissions,
		toggleAllInCategory,
		handlePageChange,
	} = useRoles();

	const handleClearSearch = () => {
		setSearchQuery('');
		setIsSearchOpen(false);
	};

	const handleCreateNew = () => {
		resetForm();
		setView('form');
	};

	const handleBack = () => {
		setView('table');
	};

	// FIXED: Handle form submission with proper flow
	const handleFormSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!name.trim()) {
			toast.error('Please enter a role name');
			return;
		}

		if (selectedPermissions.length === 0) {
			toast.error('Please select at least one permission for the role');
			return;
		}

		if (editingRoleId) {
			// Editing existing role
			await handleSaveRole(e);

			// After role name update, update permissions if needed
			const permissionsMap = Object.fromEntries(
				selectedPermissions.map((p) => [p, true]),
			);
			await handleUpdatePermissions({
				permissions: permissionsMap,
			});

			toast.success('Role updated successfully');
		} else {
			// Creating new role - handleSaveRole already creates the role
			await handleSaveRole(e);
		}

		resetForm();
		setView('table');
	};

	if (view === 'form') {
		return (
			<RoleForm
				editingRoleId={editingRoleId}
				name={name}
				selectedPermissions={selectedPermissions}
				isEditable={isEditable}
				isSaving={isSaving}
				onNameChange={setName}
				onTogglePermission={togglePermission}
				onToggleAllInCategory={toggleAllInCategory}
				onSubmit={handleFormSubmit}
				onBack={handleBack}
				onToggleEditable={() => setIsEditable(!isEditable)}
			/>
		);
	}

	return (
		<>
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
			<RoleTable
				roles={roles}
				filteredRoles={filteredRoles}
				loading={loading}
				searchQuery={searchQuery}
				isSearchOpen={isSearchOpen}
				deletingRoleId={deletingRoleId}
				currentPage={currentPage}
				totalItems={totalItems}
				pageSize={pageSize}
				onSearchChange={setSearchQuery}
				onClearSearch={handleClearSearch}
				onOpenSearch={() => setIsSearchOpen(true)}
				onCloseSearch={() => setIsSearchOpen(false)}
				onEdit={handleEdit}
				onDelete={openDeleteModal}
				onCreateNew={handleCreateNew}
				onPageChange={handlePageChange}
			/>
		</>
	);
};

export default RoleManagement;
