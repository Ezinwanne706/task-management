"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { ChevronDown, ChevronUp, Plus, X, Loader2, Check } from "lucide-react";
import { Member } from "../types";
import HydrationSafeButton from "@/components/ui/HydrationSafeButton";
import toast from "react-hot-toast";

// --- API ACTIONS ---
import { addMember } from "@/actions/members/addMember";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { getMembers } from "@/actions/members/getMembers";

// --- CONTEXT ---
import { useProjects } from "@/context/ProjectContext";

interface MembersSectionProps {
  projectId: string;
  maxDisplay?: number;
}

export default function MembersSection({
  projectId,
  maxDisplay = 4,
}: MembersSectionProps) {
  const { refreshProjects } = useProjects();
  const [showAll, setShowAll] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [projectMembers, setProjectMembers] = useState<any[]>([]);
  const [isFetchingMembers, setIsFetchingMembers] = useState(true);
  const [systemUsers, setSystemUsers] = useState<User[]>([]);

  // 1. Load all system users once on mount
  useEffect(() => {
    async function loadUsers() {
      const response = await getUsersAction({ pageSize: 100 });
      if (response.success) setSystemUsers(response.data);
    }
    loadUsers();
  }, []);

  // 2. Load members belonging to this specific project
  const loadProjectMembers = useCallback(async () => {
    if (!projectId) {
      setIsFetchingMembers(false);
      return;
    }

    setIsFetchingMembers(true);
    try {
      const response = await getMembers({
        projectId: projectId,
        pageSize: 100,
      });

      if (response.success) {
        setProjectMembers(response.data);
      }
    } catch (err) {
      console.error("Failed to load project members", err);
    } finally {
      setIsFetchingMembers(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadProjectMembers();
  }, [loadProjectMembers]);

  // 3. MAPPING LOGIC: Cross-reference userId with systemUsers to get Names
  const allMembers: Member[] = useMemo(() => {
    return projectMembers.map((m) => {
      // Find the user in the system list
      const userMatch = systemUsers.find((u) => u.id === m.userId);
      
      // Construct the name based on found user details or expanded API data
      let fullName = "Unknown Member";
      if (userMatch) {
        fullName = `${userMatch.firstName} ${userMatch.lastName}`.trim();
      } else if (m.user?.firstName) {
        fullName = `${m.user.firstName} ${m.user.lastName}`.trim();
      }

      return {
        name: fullName,
        // userMatch?.email ||
        email:  m.user?.email || "",
        role: m.role || "Member",
        //  userMatch?.avatarUrl ||
        avatar: m.user?.avatarUrl || "/Profile.svg",
      };
    });
  }, [projectMembers, systemUsers]);

  const displayedMembers = showAll
    ? allMembers
    : allMembers.slice(0, maxDisplay);
  const remainingCount = allMembers.length - maxDisplay;

  const handleAddMember = async () => {
    const input = userInput.trim();
    if (!input) return;

    setIsLoading(true);

    // Find user by Name (from datalist) or by ID
    const matchedUser = systemUsers.find(
      (user) =>
        `${user.firstName} ${user.lastName}`.toLowerCase() === input.toLowerCase() || 
        user.id.toLowerCase() === input.toLowerCase()
    );

    const identifierToSend = matchedUser ? matchedUser.id : input;

    try {
      const response = await addMember(projectId, {
        userIds: [identifierToSend],
      });

      if (response.status || response.success) {
        toast.success(`Added successfully`);
        setUserInput("");
        setIsAdding(false);
        await loadProjectMembers();
        await refreshProjects();
      } else {
        toast.error(response.message || "Failed to add member");
      }
    } catch (error) {
      toast.error("An error occurred while adding member");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="project-members" className="py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h3 className="text-xl font-bold text-gray-900">Members</h3>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
            {allMembers.length}
          </span>
          {isFetchingMembers && (
            <Loader2 size={12} className="animate-spin text-gray-400" />
          )}
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className={`p-1.5 rounded-lg border transition-all active:scale-95 ${
            isAdding
              ? "bg-red-50 border-red-100 text-red-500"
              : "border-gray-200 text-gray-500 hover:bg-gray-50"
          }`}
        >
          {isAdding ? <X size={18} /> : <Plus size={18} />}
        </button>
      </div>

      {isAdding && (
        <div className="mb-6 p-3 bg-blue-50/40 rounded-2xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
          <div className="flex gap-2">
            <input
              type="text"
              list="user-suggestions"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddMember()}
              placeholder="Search by name..."
              disabled={isLoading}
              className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <datalist id="user-suggestions">
              {systemUsers.map((u) => (
                <option key={u.id} value={`${u.firstName} ${u.lastName}`}>
                  ID: {u.id}
                </option>
              ))}
            </datalist>
            <button
              onClick={handleAddMember}
              disabled={isLoading}
              className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
            >
              {isLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Check size={16} />
              )}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {!isFetchingMembers && allMembers.length > 0
          ? displayedMembers.map((member, index) => (
              <div
                key={`${member.email}-${index}`}
                className="flex items-center gap-3 group animate-in fade-in"
              >
                <div className="relative shrink-0">
                  <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden text-[10px] font-bold text-gray-400">
                    {member.avatar && member.avatar !== "/Profile.svg" ? (
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      member.name.substring(0, 2).toUpperCase()
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                    {member.name}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate uppercase tracking-wider font-medium">
                    {member.role.replace(/ORGANIZATIONSTAFF/g, "Staff")}
                  </p>
                </div>
              </div>
            ))
          : !isFetchingMembers && (
              <div className="py-8 px-4 border-2 border-dashed border-gray-100 rounded-[32px] flex flex-col items-center justify-center text-center">
                <p className="text-sm text-gray-400 font-bold">
                  No members yet
                </p>
              </div>
            )}
        {isFetchingMembers && (
          <div className="py-4 flex justify-center italic text-gray-400 text-xs">
            Syncing members...
          </div>
        )}
      </div>

      {allMembers.length > maxDisplay && (
        <div className="mt-6 pt-4 border-t border-gray-50">
          <HydrationSafeButton
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-2 group w-full justify-center py-2 hover:bg-gray-50 rounded-xl"
          >
            <span className="text-[10px] font-black text-gray-400 group-hover:text-blue-600 flex items-center gap-1 uppercase tracking-widest">
              {showAll ? "Show Less" : `+${remainingCount} More Members`}
              {showAll ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </span>
          </HydrationSafeButton>
        </div>
      )}
    </div>
  );
}