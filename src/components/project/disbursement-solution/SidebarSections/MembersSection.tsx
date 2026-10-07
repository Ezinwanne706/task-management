"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, X, Loader2, Check } from "lucide-react";
import HydrationSafeButton from "@/components/ui/HydrationSafeButton";
import toast from "react-hot-toast";
import { addMember } from "@/actions/members/addMember";
import { deleteMember } from "@/actions/members/deleteMembers";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { getMembers } from "@/actions/members/getMembers";
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { useProjects } from "@/context/ProjectContext";

interface MembersSectionProps {
  projectId: string;
  maxDisplay?: number;
}

export default function MembersSection({
  projectId,
  maxDisplay = 4,
}: MembersSectionProps) {
  const { refreshProjects, projects } = useProjects();
  const [showAll, setShowAll] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [isFetchingMembers, setIsFetchingMembers] = useState(true);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  const currentProject = useMemo(
    () => projects.find((p) => p.id === projectId),
    [projects, projectId],
  );

  useEffect(() => {
    async function loadData() {
      const [userRes, deptRes] = await Promise.all([
        getUsersAction({ pageSize: 100 }),
        getDepartmentsAction({ pageSize: 100 }),
      ]);
      if (userRes.success) setSystemUsers(userRes.data);
      if (deptRes.success) setDepartments(deptRes.data || []);
    }
    loadData();
  }, []);

  const loadProjectMembers = useCallback(async () => {
    if (!projectId) {
      setIsFetchingMembers(false);
      return;
    }
    setIsFetchingMembers(true);
    try {
      const response = await getMembers({ projectId, pageSize: 100 });
      const members = response?.data?.projectMembers || response?.data || [];
      setProjectMembers(members);
    } catch (err) {
      console.error("Failed to load project members", err);
    } finally {
      setIsFetchingMembers(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProjectMembers();
  }, [loadProjectMembers]);

  const availableUsers = useMemo(() => {
    const existingUserIds = projectMembers.map((m) => m.userId);
    const projectOrgId = currentProject?.organizationId;
    return systemUsers
      .filter((u) => {
        const isNotMember =
          !existingUserIds.includes(u.id) &&
          !existingUserIds.includes(u.userId);
        const isSameOrg = String(u.organizationId) === String(projectOrgId);
        return isNotMember && isSameOrg;
      })
      .map((u) => {
        const dept = departments.find((d) => d.id === u.departmentId);
        const deptLabel = dept ? dept.name || dept.departmentName : "General";
        const typeLabel = (u as any).userType || (u as any).role || "";
        return {
          ...u,
          deptName: deptLabel,
          userType: typeLabel,
          suggestionDisplay: typeLabel
            ? `${deptLabel} • ${typeLabel}`
            : deptLabel,
        };
      });
  }, [systemUsers, projectMembers, departments, currentProject]);

  const allMembersData = useMemo(() => {
    return projectMembers.map((m) => {
      const userMatch = systemUsers.find(
        (u) => u.id === m.userId || u.userId === m.userId,
      );
      let fullName = "Unknown Member";
      let deptName = "General";
      let userType = "";
      let avatarUrl = "/Profile.svg";
      if (userMatch) {
        fullName = `${userMatch.firstName} ${userMatch.lastName}`.trim();
        const deptMatch = departments.find(
          (d) => d.id === userMatch.departmentId,
        );
        if (deptMatch) deptName = deptMatch.name || deptMatch.departmentName;
        userType = (userMatch as any).userType || (userMatch as any).role || "";
        avatarUrl =
          typeof userMatch.avatarUrl === "string"
            ? userMatch.avatarUrl
            : "/Profile.svg";
      }
      const roleLabel = userType ? `${deptName} • ${userType}` : deptName;
      return {
        id: m.userId,
        name: fullName,
        role: roleLabel,
        avatar: avatarUrl,
      };
    });
  }, [projectMembers, systemUsers, departments]);

  const displayedMembers = showAll
    ? allMembersData
    : allMembersData.slice(0, maxDisplay);
  const remainingCount = allMembersData.length - maxDisplay;

  const handleAddMember = async () => {
    const input = userInput.trim();
    if (!input) return;
    setIsLoading(true);
    const matchedUser = availableUsers.find(
      (user) =>
        `${user.firstName} ${user.lastName}`.toLowerCase() ===
        input.toLowerCase(),
    );
    if (!matchedUser) {
      toast.error("User not found in this organization or already in project");
      setIsLoading(false);
      return;
    }
    try {
      const response = (await addMember(projectId, {
        userIds: [matchedUser.id],
      })) as any;
      if (response.status || response.success) {
        setUserInput("");
        setIsAdding(false);
        await loadProjectMembers();
        await refreshProjects();
      }
    } catch (error) {
      toast.error("Failed to add member");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (userId: string) => {
    setIsDeletingId(userId);
    try {
      const response = (await deleteMember(projectId, {
        userIds: [userId],
      })) as any;
      if (response.status || response.success || response.statusCode === 200) {
        toast.success("Member removed");
        await loadProjectMembers();
        await refreshProjects();
      } else {
        toast.error(response.message || "Delete failed");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred");
    } finally {
      setIsDeletingId(null);
    }
  };

  return (
    <div id="project-members" className="py-6 text-[var(--pt-text)]">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xl font-bold text-[var(--pt-text)]">Members</h3>
          <span className="rounded-full bg-[var(--pt-accent-soft)] px-2 py-0.5 text-xs font-bold text-[var(--pt-accent)]">
            {allMembersData.length}
          </span>
          {isFetchingMembers && (
            <Loader2
              size={12}
              className="animate-spin text-[var(--pt-muted)]"
            />
          )}
        </div>
        <HydrationSafeButton
          onClick={() => setIsAdding(!isAdding)}
          className={`rounded-sm p-1.5 transition-all active:scale-95 ${
            isAdding
              ? "border border-red-100 bg-red-50 text-red-500 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400"
              : "bg-[var(--pt-surface-hover)] text-[var(--pt-text)]"
          }`}
        >
          {isAdding ? <X size={18} /> : <Plus size={18} />}
        </HydrationSafeButton>
      </div>

      {isAdding && (
        <div className="mb-6 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-accent-soft)]/40 p-3">
          <div className="flex gap-2">
            <input
              type="text"
              list="user-suggestions"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Search available staff..."
              className="flex-1 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-3 py-2 text-xs text-[var(--pt-text)] outline-none placeholder:text-[var(--pt-muted)]"
            />
            <datalist id="user-suggestions">
              {availableUsers.map((u) => (
                <option
                  key={u.id}
                  value={`${u.firstName} ${u.lastName}`}
                  label={u.suggestionDisplay}
                />
              ))}
            </datalist>
            <HydrationSafeButton
              onClick={handleAddMember}
              disabled={isLoading}
              className="flex min-w-[36px] items-center justify-center rounded-xl bg-[var(--pt-accent)] p-2 text-white"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Check size={16} />
              )}
            </HydrationSafeButton>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {!isFetchingMembers && allMembersData.length > 0
          ? displayedMembers.map((member) => (
              <div
                key={member.id}
                className="group flex animate-in items-center justify-between gap-4 fade-in"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[10px] font-bold text-[var(--pt-text)] shadow-sm">
                    {member.avatar !== "/Profile.svg" ? (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      member.name.substring(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[var(--pt-text)]">
                      {member.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-bold tracking-wider text-[var(--pt-muted)] uppercase">
                      {member.role}
                    </p>
                  </div>
                </div>
                <HydrationSafeButton
                  onClick={() => handleDelete(member.id)}
                  disabled={isDeletingId === member.id}
                  className="shrink-0 rounded-md p-1 text-[var(--pt-muted)] transition-all hover:bg-red-50 hover:text-red-500 md:opacity-0 md:group-hover:opacity-100 dark:hover:bg-red-950/40"
                >
                  {isDeletingId === member.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <X size={14} />
                  )}
                </HydrationSafeButton>
              </div>
            ))
          : !isFetchingMembers && (
              <div className="rounded-[32px] border-2 border-dashed border-[var(--pt-border)] py-8 text-center">
                <p className="text-sm font-bold text-[var(--pt-muted)]">
                  No members yet
                </p>
              </div>
            )}
      </div>

      {allMembersData.length > maxDisplay && (
        <div className="mt-6 border-t border-[var(--pt-border)] pt-4 text-center">
          <HydrationSafeButton
            onClick={() => setShowAll(!showAll)}
            className="border-none bg-transparent text-[10px] font-black tracking-widest text-[var(--pt-muted)] uppercase hover:text-[var(--pt-accent)]"
          >
            {showAll ? "Show Less" : `+${remainingCount} More Members`}
          </HydrationSafeButton>
        </div>
      )}
    </div>
  );
}
