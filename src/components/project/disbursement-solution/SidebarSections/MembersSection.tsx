'use client';

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, X, Loader2, Check } from "lucide-react";
import HydrationSafeButton from "@/components/ui/HydrationSafeButton";
import toast from "react-hot-toast";

// --- API ACTIONS ---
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
  // Pull projects from context to find the current project's organizationId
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

  // Find current project data to get its organizationId
  const currentProject = useMemo(() => 
    projects.find(p => p.id === projectId), 
    [projects, projectId]
  );

  useEffect(() => {
    async function loadData() {
      const [userRes, deptRes] = await Promise.all([
        getUsersAction({ pageSize: 100 }),
        getDepartmentsAction({ pageSize: 100 })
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
    const existingUserIds = projectMembers.map(m => m.userId);
    const projectOrgId = currentProject?.organizationId;
    
    return systemUsers
      .filter(u => {
        // 1. Filter out users already in the project
        const isNotMember = !existingUserIds.includes(u.id) && !existingUserIds.includes(u.userId);
        // 2. Filter by same Organization ID as the project
        const isSameOrg = String(u.organizationId) === String(projectOrgId);
        
        return isNotMember && isSameOrg;
      })
      .map(u => {
        const dept = departments.find(d => d.id === u.departmentId);
        const deptLabel = dept ? (dept.name || dept.departmentName) : "General";
        const typeLabel = (u as any).userType || (u as any).role || "";
        
        return {
          ...u,
          deptName: deptLabel,
          userType: typeLabel,
          suggestionDisplay: typeLabel ? `${typeLabel} • ${deptLabel}` : deptLabel
        };
      });
  }, [systemUsers, projectMembers, departments, currentProject]);

  const allMembersData = useMemo(() => {
    return projectMembers.map((m) => {
      const userMatch = systemUsers.find((u) => u.id === m.userId || u.userId === m.userId);
      
      let fullName = "Unknown Member";
      let deptName = "General";
      let userType = "";
      let avatarUrl = "/Profile.svg";

      if (userMatch) {
        fullName = `${userMatch.firstName} ${userMatch.lastName}`.trim();
        const deptMatch = departments.find(d => d.id === userMatch.departmentId);
        if (deptMatch) deptName = deptMatch.name || deptMatch.departmentName;
        
        // Extract dynamically matching userType/Role variant patterns from the User record data payload
        userType = (userMatch as any).userType || (userMatch as any).role || "";
        avatarUrl = userMatch.avatarUrl || "/Profile.svg";
      }

      // Combine metadata fields into a readable structural secondary description block
      const roleLabel = userType ? `${userType} • ${deptName}` : deptName;

      return {
        id: m.userId, 
        name: fullName,
        role: roleLabel,
        avatar: avatarUrl,
      };
    });
  }, [projectMembers, systemUsers, departments]);

  const displayedMembers = showAll ? allMembersData : allMembersData.slice(0, maxDisplay);
  const remainingCount = allMembersData.length - maxDisplay;

  const handleAddMember = async () => {
    const input = userInput.trim();
    if (!input) return;

    setIsLoading(true);
    const matchedUser = availableUsers.find(
      (user) => `${user.firstName} ${user.lastName}`.toLowerCase() === input.toLowerCase()
    );

    if (!matchedUser) {
      toast.error("User not found in this organization or already in project");
      setIsLoading(false);
      return;
    }

    try {
      const response = await addMember(projectId, { userIds: [matchedUser.id] }) as any;
      if (response.status || response.success) {
        // toast.success(`Member added`);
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
      const response = await deleteMember(projectId, { userIds: [userId] }) as any;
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
    <div id="project-members" className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h3 className="text-xl font-bold text-gray-900">Members</h3>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            {allMembersData.length}
          </span>
          {isFetchingMembers && <Loader2 size={12} className="animate-spin text-gray-400" />}
        </div>

        {/* Using HydrationSafeButton for the toggle */}
        <HydrationSafeButton
          onClick={() => setIsAdding(!isAdding)}
          className={`p-1.5 rounded-sm transition-all active:scale-95 ${
            isAdding ? "bg-red-50 border-red-100 text-red-500" : "bg-gray-200 text-gray-500"
          }`}
        >
          {isAdding ? <X size={18} /> : <Plus size={18} />}
        </HydrationSafeButton>
      </div>

      {isAdding && (
        <div className="mb-6 p-3 bg-blue-50/40 rounded-2xl border border-blue-100">
          <div className="flex gap-2">
            <input
              type="text"
              list="user-suggestions"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Search available staff..."
              className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none"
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
            
            {/* Using HydrationSafeButton for the add action */}
            <HydrationSafeButton
              onClick={handleAddMember}
              disabled={isLoading}
              className="bg-blue-600 text-white p-2 rounded-xl flex items-center justify-center min-w-[36px]"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            </HydrationSafeButton>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {!isFetchingMembers && allMembersData.length > 0 ? (
          displayedMembers.map((member) => (
            <div key={member.id} className="flex items-center justify-between group animate-in fade-in">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden text-[10px] font-bold text-gray-400">
                  {member.avatar !== "/Profile.svg" ? (
                    <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" />
                  ) : (
                    member.name.substring(0, 2).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate">{member.name}</p>
                  <p className="text-[11px] text-gray-500 truncate uppercase tracking-wider font-bold">{member.role}</p>
                </div>
              </div>
              
              {/* Using HydrationSafeButton for the delete action */}
              <HydrationSafeButton
                onClick={() => handleDelete(member.id)}
                disabled={isDeletingId === member.id}
                className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100"
              >
                {isDeletingId === member.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
              </HydrationSafeButton>
            </div>
          ))
        ) : !isFetchingMembers && (
          <div className="py-8 text-center border-2 border-dashed border-gray-100 rounded-[32px]">
            <p className="text-sm text-gray-400 font-bold">No members yet</p>
          </div>
        )}
      </div>

      {allMembersData.length > maxDisplay && (
        <div className="mt-6 pt-4 border-t border-gray-50 text-center">
          {/* Using HydrationSafeButton for the Show More action */}
          <HydrationSafeButton
            onClick={() => setShowAll(!showAll)}
            className="text-[10px] font-black text-gray-400 hover:text-blue-600 uppercase tracking-widest bg-transparent border-none"
          >
            {showAll ? "Show Less" : `+${remainingCount} More Members`}
          </HydrationSafeButton>
        </div>
      )}
    </div>
  );
}