// src/components/roles/RoleForm.tsx

import React from "react";
import {
	ChevronLeft,
	Lock,
	Unlock,
	ArrowRight,
	Loader2,
	CheckCircle2,
	CheckSquare,
	Square,
} from "lucide-react";
import { PERMISSIONS, PERMISSION_CATEGORIES } from "./constants";
import { toast } from "react-hot-toast";

interface RoleFormProps {
	editingRoleId: string | null;
	name: string;
	selectedPermissions: string[];
	isEditable: boolean;
	isSaving: boolean;
	onNameChange: (name: string) => void;
	onTogglePermission: (permissionId: string) => void;
	onToggleAllInCategory: (category: string) => void;
	onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
	onBack: () => void;
	onToggleEditable: () => void;
}

export const RoleForm: React.FC<RoleFormProps> = ({
	editingRoleId,
	name,
	selectedPermissions,
	isEditable,
	isSaving,
	onNameChange,
	onTogglePermission,
	onToggleAllInCategory,
	onSubmit,
	onBack,
	onToggleEditable,
}) => {
	// Validation function before submission
	const handleSubmitWithValidation = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		
		// Check if role name is provided
		if (!name.trim()) {
			toast.error("Please enter a role name");
			return;
		}
		
		// Check if at least one permission is selected
		if (selectedPermissions.length === 0) {
			toast.error("Please select at least one permission for the role");
			return;
		}
		
		// If validation passes, call the parent onSubmit
		onSubmit(e);
	};

	return (
		<div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
			<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
				<button
					onClick={onBack}
					className="flex items-center gap-2 text-gray-500 font-bold hover:text-black transition-colors"
				>
					<ChevronLeft size={20} /> Back to Roles
				</button>
				{editingRoleId && (
					<button
						onClick={onToggleEditable}
						className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all text-sm sm:text-base ${
							isEditable
								? "bg-amber-100 text-amber-700"
								: "bg-blue-100 text-blue-700"
						}`}
					>
						{isEditable ? <Lock size={16} /> : <Unlock size={16} />}
						{isEditable ? "Lock for Viewing" : "Enable Editing"}
					</button>
				)}
			</div>

			<div className="mb-8 sm:mb-10">
				<h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
					{editingRoleId ? `Manage: ${name}` : "Create New Role"}
				</h1>
				<p className="text-gray-500 mt-2 font-medium text-sm sm:text-base">
					{isEditable
						? "Manage role permissions below."
						: "Viewing current role abilities (Locked)."}
				</p>
			</div>

			<form onSubmit={handleSubmitWithValidation} className="space-y-6 sm:space-y-8">
				{/* Role Title */}
				<div className="bg-white p-4 sm:p-8 border border-gray-200 rounded-2xl sm:rounded-[2.5rem] shadow-sm">
					<label className="block text-lg sm:text-xl font-bold text-gray-900 mb-4">
						Role Title
					</label>
					<input
						type="text"
						required
						disabled={!isEditable}
						value={name}
						onChange={(e) => onNameChange(e.target.value)}
						placeholder="e.g. Management, Team Lead"
						className={`w-full max-w-md px-4 sm:px-6 py-3 sm:py-4 border rounded-xl sm:rounded-2xl outline-none transition-all font-bold text-sm sm:text-base ${
							isEditable
								? "bg-gray-50 border-gray-100 focus:ring-4 focus:ring-blue-50 focus:bg-white text-gray-900 placeholder:text-gray-400"
								: "bg-gray-100 border-transparent cursor-not-allowed text-gray-500"
						}`}
					/>
				</div>

				{/* Permissions Section */}
				<div className="bg-white p-4 sm:p-8 border border-gray-200 rounded-2xl sm:rounded-[2.5rem] shadow-sm overflow-x-auto">
					<div className="flex justify-between items-center mb-6">
						<h3 className="text-lg sm:text-xl font-bold text-gray-900">
							Permissions
						</h3>
					</div>

					{PERMISSION_CATEGORIES.map((category) => {
						const categoryPermissions = PERMISSIONS.filter(
							(p) => p.category === category
						);

						if (categoryPermissions.length === 0) return null;

						const allSelected = categoryPermissions.every((perm) =>
							selectedPermissions.includes(perm.id)
						);

						return (
							<div key={category} className="mb-10 last:mb-0">
								{/* Category Header with "Select All" */}
								<div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
									<h4 className="text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-wider">
										{category} Permissions
									</h4>

									{isEditable && (
										<button
											type="button"
											onClick={() => onToggleAllInCategory(category)}
											className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors group"
											title={`Select all ${category.toLowerCase()} permissions`}
										>
											{allSelected ? (
												<CheckSquare size={18} className="text-green-600" />
											) : (
												<Square size={18} className="text-gray-400 group-hover:text-blue-600" />
											)}
											<span className="hidden sm:inline">Select All</span>
										</button>
									)}
								</div>

								{/* Permission Cards */}
								<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
									{categoryPermissions.map((perm) => {
										const isSelected = selectedPermissions.includes(perm.id);

										return (
											<div
												key={perm.id}
												className={`p-4 sm:p-6 rounded-xl sm:rounded-4xl border-2 transition-all group relative ${
													isSelected
														? "border-black bg-gray-50"
														: "border-gray-100 bg-white hover:border-gray-200"
												} ${isEditable ? "cursor-pointer" : "cursor-default opacity-80"}`}
												onClick={() => isEditable && onTogglePermission(perm.id)}
											>
												{/* Individual Select Icon (Top Right) */}
												{isEditable && (
													<button
														type="button"
														onClick={(e) => {
															e.stopPropagation();
															onTogglePermission(perm.id);
														}}
														className="absolute top-4 right-4 p-1 text-gray-400 hover:text-black transition-colors rounded-md hover:bg-gray-100"
														title={isSelected ? "Deselect this permission" : "Select this permission"}
													>
														{isSelected ? (
															<CheckSquare size={19} className="text-black" />
														) : (
															<Square size={19} />
														)}
													</button>
												)}

												<div className="flex justify-between items-start mb-3 sm:mb-4 pr-8">
													<div className="p-2 sm:p-3 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100">
														{perm.icon}
													</div>
													{isSelected && !isEditable && (
														<CheckCircle2 size={18} className="text-black" />
													)}
												</div>

												<h4 className="font-bold text-gray-900 text-sm sm:text-base pr-6">
													{perm.label}
												</h4>
												<p className="text-[10px] sm:text-xs text-gray-400 mt-1 font-medium leading-relaxed">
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

				{/* Action Buttons */}
				<div className="flex justify-end gap-3 sm:gap-4">
					<button
						type="button"
						onClick={onBack}
						className="px-6 sm:px-8 py-3 sm:py-4 font-bold text-gray-400 text-sm sm:text-base"
					>
						Discard
					</button>
					{isEditable && (
						<button
							type="submit"
							disabled={isSaving}
							className="px-8 sm:px-10 py-3 sm:py-4 bg-black text-white rounded-xl sm:rounded-2xl font-bold flex items-center gap-2 shadow-xl hover:scale-[1.02] active:scale-95 transition-all disabled:bg-gray-400 text-sm sm:text-base"
						>
							{isSaving ? (
								<Loader2 className="animate-spin" size={18} />
							) : editingRoleId ? (
								"Update Role"
							) : (
								"Save Role"
							)}
							{!isSaving && <ArrowRight size={18} className="sm:w-5 sm:h-5" />}
						</button>
					)}
				</div>
			</form>
		</div>
	);
};