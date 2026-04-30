// src/components/roles/RoleForm.tsx

import React from "react";
import {
	ChevronLeft,
	Lock,
	Unlock,
	ArrowRight,
	Loader2,
	CheckCircle2,
} from "lucide-react";
import { PERMISSIONS, PERMISSION_CATEGORIES } from "./constants";

interface RoleFormProps {
	editingRoleId: string | null;
	name: string;
	selectedPermissions: string[];
	isEditable: boolean;
	isSaving: boolean;
	onNameChange: (name: string) => void;
	onTogglePermission: (permissionId: string) => void;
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
	onSubmit,
	onBack,
	onToggleEditable,
}) => {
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
						? "Define the abilities for this user role."
						: "Viewing current role abilities (Locked)."}
				</p>
			</div>
			<form onSubmit={onSubmit} className="space-y-6 sm:space-y-8">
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

				<div className="bg-white p-4 sm:p-8 border border-gray-200 rounded-2xl sm:rounded-[2.5rem] shadow-sm overflow-x-auto">
					<h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-6">
						Permissions
					</h3>
					{PERMISSION_CATEGORIES.map((category) => {
						const categoryPermissions = PERMISSIONS.filter(
							(p) => p.category === category,
						);
						if (categoryPermissions.length === 0) return null;
						return (
							<div key={category} className="mb-8 last:mb-0">
								<h4 className="text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
									{category} Permissions
								</h4>
								<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
									{categoryPermissions.map((perm) => {
										const isSelected = selectedPermissions.includes(perm.id);
										return (
											<div
												key={perm.id}
												onClick={() =>
													isEditable && onTogglePermission(perm.id)
												}
												className={`p-4 sm:p-6 rounded-xl sm:rounded-4xl border-2 transition-all cursor-pointer ${
													isSelected
														? "border-black bg-gray-50"
														: "border-gray-50 bg-white"
												} ${isEditable ? "hover:border-gray-200" : "cursor-default opacity-80"}`}
											>
												<div className="flex justify-between items-start mb-3 sm:mb-4">
													<div className="p-2 sm:p-3 bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100">
														{perm.icon}
													</div>
													{isSelected && (
														<CheckCircle2
															size={18}
															className="text-black sm:w-5.5 sm:h-5.5"
														/>
													)}
												</div>
												<h4 className="font-bold text-gray-900 text-sm sm:text-base">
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
