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
  const handleSubmitWithValidation = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter a role name");
      return;
    }

    if (selectedPermissions.length === 0) {
      toast.error("Please select at least one permission for the role");
      return;
    }

    onSubmit(e);
  };

  return (
    <div className="mx-auto max-w-6xl animate-in fade-in slide-in-from-bottom-4 px-4 py-8 duration-500 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 font-bold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
        >
          <ChevronLeft size={20} /> Back to Roles
        </button>
        {editingRoleId && (
          <button
            type="button"
            onClick={onToggleEditable}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all sm:text-base ${
              isEditable
                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                : "bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
            }`}
          >
            {isEditable ? <Lock size={16} /> : <Unlock size={16} />}
            {isEditable ? "Lock for Viewing" : "Enable Editing"}
          </button>
        )}
      </div>

      <div className="mb-8 sm:mb-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--pt-text)] sm:text-4xl">
          {editingRoleId ? `Manage: ${name}` : "Create New Role"}
        </h1>
        <p className="mt-2 text-sm font-medium text-[var(--pt-muted)] sm:text-base">
          {isEditable
            ? "Manage role permissions below."
            : "Viewing current role abilities (Locked)."}
        </p>
      </div>

      <form
        onSubmit={handleSubmitWithValidation}
        className="space-y-6 sm:space-y-8"
      >
        {/* Role Title */}
        <div className="rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm sm:rounded-[2.5rem] sm:p-8">
          <label className="mb-4 block text-lg font-bold text-[var(--pt-text)] sm:text-xl">
            Role Title
          </label>
          <input
            type="text"
            required
            disabled={!isEditable}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g. Management, Team Lead"
            className={`w-full max-w-md rounded-xl border px-4 py-3 text-sm font-bold outline-none transition-all sm:rounded-2xl sm:px-6 sm:py-4 sm:text-base ${
              isEditable
                ? "border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[var(--pt-text)] placeholder:text-[var(--pt-muted)] focus:bg-[var(--pt-surface)] focus:ring-4 focus:ring-[var(--pt-accent-soft)]"
                : "cursor-not-allowed border-transparent bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
            }`}
          />
        </div>

        {/* Permissions Section */}
        <div className="overflow-x-auto rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm sm:rounded-[2.5rem] sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-bold text-[var(--pt-text)] sm:text-xl">
              Permissions
            </h3>
          </div>

          {PERMISSION_CATEGORIES.map((category) => {
            const categoryPermissions = PERMISSIONS.filter(
              (p) => p.category === category,
            );

            if (categoryPermissions.length === 0) return null;

            const allSelected = categoryPermissions.every((perm) =>
              selectedPermissions.includes(perm.id),
            );

            return (
              <div key={category} className="mb-10 last:mb-0">
                <div className="mb-4 flex items-center justify-between border-b border-[var(--pt-border)] pb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)] sm:text-sm">
                    {category} Permissions
                  </h4>

                  {isEditable && (
                    <button
                      type="button"
                      onClick={() => onToggleAllInCategory(category)}
                      className="group flex items-center gap-1.5 text-xs font-medium text-[var(--pt-accent)] transition-colors hover:opacity-90"
                      title={`Select all ${category.toLowerCase()} permissions`}
                    >
                      {allSelected ? (
                        <CheckSquare size={18} className="text-green-600" />
                      ) : (
                        <Square
                          size={18}
                          className="text-[var(--pt-muted)] group-hover:text-[var(--pt-accent)]"
                        />
                      )}
                      <span className="hidden sm:inline">Select All</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {categoryPermissions.map((perm) => {
                    const isSelected = selectedPermissions.includes(perm.id);

                    return (
                      <div
                        key={perm.id}
                        className={`group relative rounded-xl border-2 p-4 transition-all sm:rounded-4xl sm:p-6 ${
                          isSelected
                            ? "border-[var(--pt-text)] bg-[var(--pt-surface-hover)]"
                            : "border-[var(--pt-border)] bg-[var(--pt-surface)] hover:border-[var(--pt-muted)]"
                        } ${isEditable ? "cursor-pointer" : "cursor-default opacity-80"}`}
                        onClick={() =>
                          isEditable && onTogglePermission(perm.id)
                        }
                      >
                        {isEditable && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePermission(perm.id);
                            }}
                            className="absolute right-4 top-4 rounded-md p-1 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
                            title={
                              isSelected
                                ? "Deselect this permission"
                                : "Select this permission"
                            }
                          >
                            {isSelected ? (
                              <CheckSquare
                                size={19}
                                className="text-[var(--pt-text)]"
                              />
                            ) : (
                              <Square size={19} />
                            )}
                          </button>
                        )}

                        <div className="mb-3 flex items-start justify-between pr-8 sm:mb-4">
                          <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 shadow-sm sm:rounded-2xl sm:p-3">
                            {perm.icon}
                          </div>
                          {isSelected && !isEditable && (
                            <CheckCircle2
                              size={18}
                              className="text-[var(--pt-text)]"
                            />
                          )}
                        </div>

                        <h4 className="pr-6 text-sm font-bold text-[var(--pt-text)] sm:text-base">
                          {perm.label}
                        </h4>
                        <p className="mt-1 text-[10px] font-medium leading-relaxed text-[var(--pt-muted)] sm:text-xs">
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
            className="px-6 py-3 text-sm font-bold text-[var(--pt-muted)] sm:px-8 sm:py-4 sm:text-base"
          >
            Discard
          </button>
          {isEditable && (
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 rounded-xl bg-[var(--pt-text)] px-8 py-3 text-sm font-bold text-[var(--pt-bg)] shadow-xl transition-all hover:opacity-90 active:scale-95 disabled:opacity-50 sm:rounded-2xl sm:px-10 sm:py-4 sm:text-base"
            >
              {isSaving ? (
                <Loader2 className="animate-spin" size={18} />
              ) : editingRoleId ? (
                "Update Role"
              ) : (
                "Save Role"
              )}
              {!isSaving && <ArrowRight size={18} className="sm:h-5 sm:w-5" />}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
