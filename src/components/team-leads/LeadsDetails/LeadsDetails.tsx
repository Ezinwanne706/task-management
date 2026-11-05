"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Trash2,
  AlertTriangle,
  MoreVertical,
  UserCog,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import ProfileOverview from "@/components/team-leads/LeadsDetails/ProfileOverview";
import Performance from "@/components/team-leads/LeadsDetails/Performance";
import LeadsWorkspace from "@/components/team-leads/LeadsDetails/LeadsWorkspace/LeadsWorkspace";
import Tasks from "@/components/team-leads/LeadsDetails/Tasks";
import { useToast } from "@/components/ui/toast";
import { getOneUserAction } from "@/actions/users/getOneUser";
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { deleteUser } from "@/actions/users/deleteUser";
import { changeUserRole } from "@/actions/roles/changeUserRole";
import { suspendActivateUser } from "@/actions/users/suspendActivateUser";
import { unsuspendUser } from "@/actions/users/unsuspendUser";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

type RoleOption = { id: string; name: string };

/** Resolve the role id the backend actually has for this user */
function resolveUserRoleId(
  userData: Record<string, unknown>,
  roles: RoleOption[],
): { roleId: string; roleName: string } {
  const looksLikeRoleId = (v: unknown) =>
    typeof v === "string" && /^R-/i.test(v.trim());

  const candidates: string[] = [];

  const push = (v: unknown) => {
    if (looksLikeRoleId(v)) candidates.push(String(v).trim());
  };

  push(userData.roleId);
  push(userData.RoleId);

  if (Array.isArray(userData.roleIds)) {
    userData.roleIds.forEach(push);
  }

  if (Array.isArray(userData.userRole)) {
    userData.userRole.forEach(push);
  } else {
    push(userData.userRole);
  }

  if (Array.isArray(userData.roles)) {
    userData.roles.forEach((r) => {
      if (typeof r === "string") {
        push(r);
      } else if (r && typeof r === "object") {
        const obj = r as Record<string, unknown>;
        push(obj.id);
        push(obj.roleId);
      }
    });
  }

  const nameHints = [
    userData.roleName,
    userData.role,
    ...(Array.isArray(userData.userRole)
      ? userData.userRole.filter(
          (x) => typeof x === "string" && !looksLikeRoleId(x),
        )
      : []),
  ]
    .map((x) => String(x || "").trim().toUpperCase())
    .filter(Boolean);

  for (const name of nameHints) {
    const match = roles.find(
      (r) =>
        r.name?.replace(/_/g, " ").toUpperCase() ===
        name.replace(/_/g, " "),
    );
    if (match?.id) candidates.push(match.id);
  }

  const roleId = candidates[0] || "";
  const roleData = roles.find((r) => r.id === roleId);
  const roleName =
    roleData?.name ||
    String(userData.roleName || userData.role || "Staff Member");

  return { roleId, roleName };
}

/* ------------------------------------------------------------------ */
/* Modals                                                              */
/* ------------------------------------------------------------------ */

const SuspensionModal = ({
  isOpen,
  onClose,
  isSuspended,
  userName,
  onConfirm,
  isProcessing,
}: {
  isOpen: boolean;
  onClose: () => void;
  isSuspended: boolean;
  userName: string;
  onConfirm: (reason: string) => void;
  isProcessing: boolean;
}) => {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen) setReason("");
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    onConfirm(reason);
  };

  return (
    <div className="fixed inset-0 z-[1001] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-in fade-in zoom-in rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-2xl duration-200">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isSuspended ? (
              <ShieldCheck className="h-5 w-5 text-green-600" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-amber-600" />
            )}
            <h3 className="text-lg font-bold text-[var(--pt-text)]">
              {isSuspended ? "Unsuspend User" : "Suspend User"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            <X size={20} className="text-[var(--pt-muted)]" />
          </button>
        </div>

        <p className="mb-4 text-sm text-[var(--pt-muted)]">
          Please provide a valid administrative reason to{" "}
          {isSuspended ? "unsuspend" : "suspend"}{" "}
          <span className="font-bold text-[var(--pt-text)]">{userName}</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              Reason
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={`Type reason for ${isSuspended ? "unsuspension" : "suspension"}...`}
              className="mt-1 w-full resize-none rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3 text-sm font-medium text-[var(--pt-text)] outline-none transition-all focus:ring-2 focus:ring-[var(--pt-accent)]"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="flex-1 rounded-xl px-4 py-2.5 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isProcessing || !reason.trim()}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white shadow-md transition-colors ${
                isSuspended
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-amber-600 hover:bg-amber-700"
              }`}
            >
              {isProcessing ? (
                <Loader2 size={16} className="animate-spin" />
              ) : isSuspended ? (
                "Confirm Unsuspend"
              ) : (
                "Confirm Suspend"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const RoleChangeModal = ({
  isOpen,
  onClose,
  userName,
  currentRoleId,
  currentRoleName,
  roles,
  userId,
  orgId,
  showToast,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  currentRoleId: string;
  currentRoleName: string;
  roles: RoleOption[];
  userId: string;
  orgId: string;
  showToast: (msg: string, type: "success" | "error") => void;
  onSuccess: () => void;
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedRoleId(currentRoleId || "");
    }
  }, [isOpen, currentRoleId]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!selectedRoleId || selectedRoleId === currentRoleId) {
      onClose();
      return;
    }

    if (!currentRoleId) {
      showToast(
        "Current role is missing. Close the panel, reopen the user, and try again.",
        "error",
      );
      return;
    }

    if (!orgId) {
      showToast("Organization ID is missing for this user.", "error");
      return;
    }

    if (!userId) {
      showToast("User ID is missing.", "error");
      return;
    }

    setIsUpdating(true);
    try {
      await changeUserRole({
        userId,
        oldRoleId: currentRoleId,
        newRoleId: selectedRoleId,
        orgId,
      });
      showToast("User role updated successfully", "success");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to update role",
        "error",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-in fade-in zoom-in rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-2xl duration-200">
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-bold text-[var(--pt-text)]">
            Change User Role
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            <X size={20} className="text-[var(--pt-muted)]" />
          </button>
        </div>

        <div className="space-y-4 text-left">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              User
            </label>
            <p className="font-medium text-[var(--pt-text)]">{userName}</p>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              Current Role
            </label>
            <p className="mt-1 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-2 text-sm font-semibold text-[var(--pt-text)]">
              {currentRoleName?.replace(/_/g, " ") || "Unknown"}
              {!currentRoleId && (
                <span className="mt-1 block text-xs font-normal text-amber-600">
                  Role ID missing — reopen this user after refreshing the list
                </span>
              )}
            </p>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[var(--pt-muted)]">
              New Role
            </label>
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-3 text-sm font-medium text-[var(--pt-text)] outline-none transition-all focus:ring-2 focus:ring-[var(--pt-accent)]"
            >
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl px-4 py-2.5 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={
              isUpdating ||
              !currentRoleId ||
              !selectedRoleId ||
              selectedRoleId === currentRoleId
            }
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--pt-accent)] px-4 py-2.5 text-sm font-bold text-white shadow-md transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  userName,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
  userName: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4 text-center backdrop-blur-sm">
      <div className="w-full max-w-sm animate-in fade-in zoom-in rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-xl duration-200">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40">
          <AlertTriangle className="h-6 w-6 text-red-600" />
        </div>
        <h3 className="text-lg font-bold text-[var(--pt-text)]">Delete User?</h3>
        <p className="mt-2 text-sm text-[var(--pt-muted)]">
          Are you sure you want to delete{" "}
          <span className="font-bold text-[var(--pt-text)]">{userName}</span>? This
          action cannot be undone.
        </p>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 rounded-xl bg-[var(--pt-surface-hover)] px-4 py-2 text-sm font-bold text-[var(--pt-text)] hover:opacity-90"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
          >
            {isDeleting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              "Delete"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

type ViewType =
  | "details"
  | "profile"
  | "tasks"
  | "workspaces"
  | "team"
  | "performance";

type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface LeadsDetailsProps {
  leadId: string;
  onClose: () => void;
  roles: RoleOption[];
  setCurrentView?: (view: string) => void;
}

const LeadsDetails: React.FC<LeadsDetailsProps> = ({
  leadId,
  onClose,
  roles,
}) => {
  const [lead, setLead] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>("profile");
  const [history, setHistory] = useState<ViewType[]>(["profile"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isSuspensionModalOpen, setIsSuspensionModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSuspensionProcessing, setIsSuspensionProcessing] = useState(false);
  const { showToast } = useToast();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchUserDetails = useCallback(async () => {
    if (!leadId) return;

    setLoading(true);
    setError(null);

    try {
      const [userRes, deptRes, tasksRes] = await Promise.all([
        getOneUserAction(leadId),
        getDepartmentsAction({ pageSize: 100 }),
        getTasksAction({ assigneeId: leadId, pageSize: 100 }),
      ]);

      if (userRes.success && userRes.data) {
        const userData = userRes.data as Record<string, unknown>;

        const { roleId, roleName } = resolveUserRoleId(userData, roles);

        const departments = deptRes.success ? deptRes.data : [];
        const deptData = (departments as Record<string, unknown>[]).find(
          (d) =>
            String(d.id) === String(userData.departmentId) ||
            String(d.departmentId) === String(userData.departmentId),
        );
        const departmentName = deptData
          ? String(deptData.name || deptData.departmentName || "General")
          : "General";

        const tasks = tasksRes.success
          ? (tasksRes.data as { tasks?: unknown[] })?.tasks ||
            tasksRes.data ||
            []
          : [];
        const taskList = Array.isArray(tasks) ? tasks : [];
        const completedCount = taskList.filter((t) => {
          const status = String(
            (t as { taskStatus?: string })?.taskStatus || "",
          ).toUpperCase();
          return ["DONE", "COMPLETED"].includes(status);
        }).length;

        const isUserSuspended = Boolean(
          userData.isSuspended || userData.status === "SUSPENDED",
        );

        const firstName = String(userData.firstName || "");
        const lastName = String(userData.lastName || "");

        setLead({
          ...userData,
          name: `${firstName} ${lastName}`.trim(),
          roleName,
          roleId,
          organizationId: userData.organizationId,
          department: departmentName,
          points: completedCount * 2,
          isSuspended: isUserSuspended,
          image:
            userData.profileImage ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(firstName)}+${encodeURIComponent(lastName)}&background=random`,
        });
      } else {
        setError(userRes.message || "User profile not found");
        showToast(userRes.message || "Failed to load profile", "error");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }, [leadId, roles, showToast]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    setIsDeleteModalOpen(false);
    onClose();
    try {
      await deleteUser(leadId);
      showToast("User deleted successfully", "success");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Failed to delete user.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSuspensionToggle = async (reason: string) => {
    setIsSuspensionProcessing(true);
    try {
      if (lead?.isSuspended) {
        await unsuspendUser({ userId: leadId, reason });
        showToast("User has been successfully unsuspended", "success");
      } else {
        await suspendActivateUser({ userId: leadId, reason });
        showToast("User has been successfully suspended", "success");
      }
      setIsSuspensionModalOpen(false);
      fetchUserDetails();
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : "Failed to update user status profile",
        "error",
      );
    } finally {
      setIsSuspensionProcessing(false);
    }
  };

  const handleViewChange: SetCurrentView = (value) => {
    const nextView =
      typeof value === "function" ? value(currentView) : value;
    if (nextView === currentView) return;
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, nextView]);
    setHistoryIndex(newHistory.length);
    setCurrentView(nextView);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setCurrentView(history[prevIndex]);
    } else {
      onClose();
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setCurrentView(history[nextIndex]);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-[var(--pt-surface)] p-10">
        <Loader2 className="animate-spin text-[var(--pt-accent)]" size={32} />
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
          Loading Profile...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[var(--pt-surface)] p-10 text-center">
        <p className="mb-4 font-bold text-red-500">{error}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-sm text-[var(--pt-accent)] underline"
        >
          Close Panel
        </button>
      </div>
    );
  }

  const orderedTabs: { key: ViewType; label: string }[] = [
    { key: "profile", label: "Profile Overview" },
    { key: "tasks", label: "Tasks" },
    { key: "workspaces", label: "Workspaces" },
    { key: "performance", label: "Performance" },
  ];

  const leadName = String(lead?.name || "");
  const leadRoleId = String(lead?.roleId || "");
  const leadRoleName = String(lead?.roleName || "");
  const leadOrgId = String(lead?.organizationId || "");
  const leadIsSuspended = Boolean(lead?.isSuspended);
  const leadDepartment = String(lead?.department || "");
  const leadPoints = Number(lead?.points || 0);
  const leadFirstName = String(lead?.firstName || "");
  const leadLastName = String(lead?.lastName || "");
  const leadIdValue = String(lead?.id || leadId);

  return (
    <div className="relative h-full w-full overflow-y-auto bg-[var(--pt-surface)]">
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        userName={leadName}
      />

      <RoleChangeModal
        isOpen={isRoleModalOpen}
        onClose={() => setIsRoleModalOpen(false)}
        userName={leadName}
        currentRoleId={leadRoleId}
        currentRoleName={leadRoleName}
        roles={roles}
        userId={leadId}
        orgId={leadOrgId}
        showToast={showToast}
        onSuccess={fetchUserDetails}
      />

      <SuspensionModal
        isOpen={isSuspensionModalOpen}
        onClose={() => setIsSuspensionModalOpen(false)}
        isSuspended={leadIsSuspended}
        userName={leadName}
        onConfirm={handleSuspensionToggle}
        isProcessing={isSuspensionProcessing}
      />

      <div className="px-4 pt-2 md:px-6">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--pt-border)] pb-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goBack}
                className="rounded p-1 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={goForward}
                disabled={historyIndex >= history.length - 1}
                className={`rounded p-1 transition-colors ${
                  historyIndex < history.length - 1
                    ? "text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
                    : "cursor-not-allowed text-[var(--pt-muted)] opacity-40"
                }`}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex items-center gap-2 text-sm">
              <span
                onClick={onClose}
                className="cursor-pointer text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              >
                Team Leads
              </span>
              <span className="text-[var(--pt-muted)]">/</span>
              <span className="font-medium capitalize text-[var(--pt-text)]">
                {leadName}
              </span>
            </nav>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 flex w-full flex-col items-center gap-4 text-center md:flex-row md:items-center md:text-left">
          <div className="relative h-20 w-20 shrink-0 md:h-16 md:w-16">
            <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] text-2xl font-bold uppercase text-[var(--pt-accent)]">
              {leadFirstName?.[0]}
              {leadLastName?.[0]}
            </div>
            {leadIsSuspended && (
              <span
                className="absolute -bottom-1 -right-1 rounded-full border-2 border-[var(--pt-surface)] bg-amber-500 p-1 text-white shadow-sm"
                title="Suspended"
              >
                <ShieldAlert size={14} />
              </span>
            )}
          </div>

          <div className="flex w-full flex-1 items-center justify-between">
            <div className="flex flex-col items-center md:items-start">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold capitalize leading-tight text-[var(--pt-text)]">
                  {leadName}
                </h3>
                {leadIsSuspended && (
                  <span className="rounded-md border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-400">
                    Suspended
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2 text-xs text-[var(--pt-muted)] md:justify-start md:text-sm">
                <span className="uppercase">
                  {leadRoleName.replace(/_/g, " ")}
                </span>
                <span className="text-[var(--pt-muted)]">•</span>
                <span className="uppercase">{leadDepartment}</span>
                <span className="text-[var(--pt-muted)]">•</span>
                <div className="flex items-center">
                  <img src="/Group 598.svg" alt="pts" className="mr-1 h-3 w-3" />
                  <span className="font-bold text-[var(--pt-text)]">
                    {leadPoints} points
                  </span>
                </div>
              </div>
            </div>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-2.5 text-[var(--pt-muted)] shadow-sm transition-all hover:bg-[var(--pt-surface)]"
              >
                <MoreVertical size={18} />
              </button>

              {isMenuOpen && (
                <div className="absolute right-0 z-[100] mt-2 w-56 animate-in slide-in-from-top-2 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2 shadow-xl duration-200">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRoleModalOpen(true);
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
                  >
                    <UserCog size={16} className="text-[var(--pt-accent)]" />
                    Change User Role
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSuspensionModalOpen(true);
                      setIsMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
                      leadIsSuspended
                        ? "text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30"
                        : "text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                    }`}
                  >
                    {leadIsSuspended ? (
                      <>
                        <ShieldCheck size={16} className="text-green-500" />
                        Unsuspend User
                      </>
                    ) : (
                      <>
                        <ShieldAlert size={16} className="text-amber-500" />
                        Suspend User
                      </>
                    )}
                  </button>
                  <div className="mx-2 my-1 h-px bg-[var(--pt-border)]" />
                  <button
                    type="button"
                    onClick={() => {
                      setIsDeleteModalOpen(true);
                      setIsMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 size={16} />
                    Delete User
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between overflow-hidden border-b border-[var(--pt-border)] md:justify-start">
          <div className="flex items-center gap-x-0.5 sm:gap-x-2">
            {orderedTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleViewChange(tab.key)}
                className={`whitespace-nowrap border-b-2 px-3 py-2 text-xs font-semibold transition-colors md:text-sm ${
                  currentView === tab.key
                    ? "border-[var(--pt-accent)] text-[var(--pt-accent)]"
                    : "border-transparent text-[var(--pt-muted)] hover:text-[var(--pt-accent)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {currentView === "profile" && (
          <ProfileOverview
            lead={lead as any}
            onClose={() => {}}
            setCurrentView={handleViewChange}
          />
        )}
        {currentView === "tasks" && (
          <Tasks
            assigneeID={leadIdValue}
            userName={leadName}
            onClose={() => {}}
            setCurrentView={handleViewChange}
          />
        )}
        {currentView === "workspaces" && (
          <LeadsWorkspace
            lead={lead}
            onClose={() => {}}
            setCurrentView={handleViewChange}
          />
        )}
        {currentView === "performance" && (
          <Performance
            lead={lead as any}
            onClose={() => {}}
            setCurrentView={handleViewChange}
          />
        )}
      </div>
    </div>
  );
};

export default LeadsDetails;