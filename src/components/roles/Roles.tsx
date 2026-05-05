'use client';

import React from 'react';
import { useRoles } from './useRoles';
import { RoleTable } from './RoleTable';
import { RoleForm } from './RoleForm';
import { DeleteConfirmModal } from './DeleteConfirmModal';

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
				onSubmit={async (e) => {
					e.preventDefault();

					const permissionsMap = Object.fromEntries(
						selectedPermissions.map((p) => [p, true]),
					);

					await handleSaveRole(e);

					if (editingRoleId) {
						await handleUpdatePermissions({
							permissions: permissionsMap,
						});
					}

					resetForm();
					setView('table');
				}}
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
