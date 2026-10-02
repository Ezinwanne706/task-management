"use client";

import {
  Search,
  ChevronDown,
  ListFilter,
  Menu,
  HelpCircle,
  X,
  PlayCircle,
  Loader2,
  ArrowRight,
  User as UserIcon,
  ShieldCheck,
  Building2,
} from "lucide-react";
import Image from "next/image";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HydrationSafeButton from "@/components/ui/HydrationSafeButton";
import { useUser } from "@/context/UserContext";
import { getRolesAction } from "@/actions/roles/getAllRoles";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import Link from "next/link";
import Cookies from "js-cookie";

/** Read org name from cookie / session (set after create-organisation or login) */
function readOrganizationName(): string | null {
  try {
    const fromCookie = Cookies.get("organizationName");
    if (fromCookie?.trim()) return fromCookie.trim();

    if (typeof window !== "undefined") {
      const fromSession = sessionStorage.getItem("organizationName");
      if (fromSession?.trim()) return fromSession.trim();

      const raw = sessionStorage.getItem("userData");
      if (raw) {
        const parsed = JSON.parse(raw) as { organizationName?: string };
        if (parsed?.organizationName?.trim()) {
          return parsed.organizationName.trim();
        }
      }
    }
  } catch {
    /* ignore */
  }
  return null;
}

function readHasOrganization(): boolean {
  try {
    if (Cookies.get("organizationId")) return true;
    if (readOrganizationName()) return true;
  } catch {
    /* ignore */
  }
  return false;
}

/** Compact badge next to the mobile menu / title area */
export const OrganizationBadge = () => {
  const [orgName, setOrgName] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
    setOrgName(readOrganizationName());
  }, []);

  if (!isHydrated || !orgName) return null;

  return (
    <div
      className="hidden sm:flex items-center gap-2 min-w-0 max-w-[160px] md:max-w-[220px] px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-100"
      title={orgName}
    >
      <Building2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
      <span className="text-xs font-bold text-gray-800 truncate">{orgName}</span>
    </div>
  );
};

export const SearchInput = () => {
  const { realUser } = useUser();
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const clearSearch = () => {
    setSearchTerm("");
    setResults([]);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        clearSearch();
        setIsSearchExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = useCallback(
    async (query: string) => {
      if (!query.trim() || !realUser?.userId) {
        setResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const res = await getTasksAction({
          pageSize: 10,
          search: query,
          createdBy: realUser.userId,
        } as any);

        if (res.success) {
          const allTasks =
            res.data?.tasks || (Array.isArray(res.data) ? res.data : []);
          const createdByMe = allTasks.filter(
            (task: any) => task.createdBy === realUser.userId,
          );
          setResults(createdByMe);
        } else {
          setResults([]);
        }
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [realUser?.userId],
  );

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm, handleSearch]);

  const ResultsDropdown = () => (
    <AnimatePresence>
      {searchTerm.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 5 }}
          className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl z-[60] overflow-hidden"
        >
          {isSearching ? (
            <div className="p-4 flex justify-center">
              <Loader2 className="animate-spin text-blue-600" size={18} />
            </div>
          ) : results.length > 0 ? (
            <div className="flex flex-col">
              <div className="py-1 max-h-[350px] overflow-y-auto">
                {results.map((task) => {
                  const firstAssignee = task.assigneeIds?.[0];
                  const isAssignedToOther =
                    firstAssignee &&
                    String(firstAssignee) !== String(realUser?.userId);

                  return (
                    <div
                      key={task.id}
                      className="px-4 py-3 border-b border-gray-50 last:border-0 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <p className="text-sm font-bold text-gray-900 truncate">
                          {task.title}
                        </p>
                        <span
                          className={`text-[9px] shrink-0 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter ${
                            task.taskType === "PERSONAL"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-purple-100 text-purple-700"
                          }`}
                        >
                          {task.taskType}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 mt-1.5">
                        <p className="text-[10px] text-gray-500 font-bold uppercase whitespace-nowrap">
                          {task.taskStatus?.replace(/_/g, " ")}
                        </p>
                        <span className="text-[10px] text-gray-300">•</span>
                        <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tight">
                          {task.taskPriority}
                        </p>
                        {isAssignedToOther && (
                          <>
                            <span className="text-[10px] text-gray-300">•</span>
                            <p className="text-[10px] text-amber-600 font-black uppercase whitespace-nowrap">
                              Assigned
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <Link
                href="/dashboard/my-tasks"
                onClick={() => {
                  clearSearch();
                  setIsSearchExpanded(false);
                }}
                className="flex items-center justify-center gap-2 py-3 bg-gray-50 hover:bg-black hover:text-white text-gray-900 text-[11px] font-black uppercase transition-all border-t border-gray-100"
              >
                View All Tasks <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-gray-400 font-medium">
              No tasks found
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!isHydrated) {
    return (
      <div ref={searchRef} className="flex items-center w-full max-w-xs xl:max-w-sm">
        <div className="hidden lg:block relative w-full">
          <div className="w-full py-2.5 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50/50 h-10" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={searchRef}
      className="flex items-center w-full max-w-xs xl:max-w-sm"
      suppressHydrationWarning
    >
      {!isSearchExpanded && (
        <button
          onClick={() => setIsSearchExpanded(true)}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          suppressHydrationWarning
        >
          <Search className="h-4 w-4 text-gray-400" />
        </button>
      )}

      <div className="hidden lg:block relative w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search for tasks"
          className="w-full py-2.5 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50/50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          suppressHydrationWarning
        />
        {searchTerm ? (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            suppressHydrationWarning
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <ListFilter className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-600" />
        )}
        <ResultsDropdown />
      </div>

      <AnimatePresence>
        {isSearchExpanded && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="lg:hidden fixed inset-x-0 top-0 bg-white h-16 flex items-center px-4 z-[100] shadow-md"
          >
            <div className="relative w-full flex items-center">
              <Search className="absolute left-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full py-2.5 pl-10 pr-10 text-sm border-none bg-gray-100 rounded-full focus:ring-0"
                suppressHydrationWarning
              />
              <button
                onClick={() => {
                  if (searchTerm) clearSearch();
                  else setIsSearchExpanded(false);
                }}
                className="absolute right-3 p-1"
                suppressHydrationWarning
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
              <div className="absolute top-full left-0 right-0 mt-2">
                <ResultsDropdown />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ProfileMenu = () => {
  const [showHelpMenu, setShowHelpMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [roleName, setRoleName] = useState<string>("");
  const [orgName, setOrgName] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const { realUser } = useUser();
  const helpMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsHydrated(true);
    setOrgName(readOrganizationName());
  }, []);

  useEffect(() => {
    const fetchRoleName = async () => {
      if (realUser?.roleId) {
        try {
          const res = await getRolesAction({ pageSize: 100 });
          const rolesArray = res.data?.roles || res.data || [];
          const matchedRole = rolesArray.find(
            (r: any) => r.id === realUser.roleId,
          );
          setRoleName(
            matchedRole
              ? matchedRole.name.replace(/_/g, " ")
              : realUser.roleId.replace(/_/g, " "),
          );
        } catch {
          setRoleName(realUser.roleId.replace(/_/g, " "));
        }
      }
    };
    fetchRoleName();
  }, [realUser?.roleId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        helpMenuRef.current &&
        !helpMenuRef.current.contains(event.target as Node)
      ) {
        setShowHelpMenu(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleStartTutorial = () => {
    setShowHelpMenu(false);
    window.dispatchEvent(
      new CustomEvent("play-tutorial", { detail: { id: "onboarding" } }),
    );
  };

  if (!isHydrated) {
    return (
      <div className="flex items-center space-x-2 md:space-x-4">
        <div className="w-8 h-8 rounded-lg bg-gray-100" />
        <div className="w-8 h-8 rounded-lg bg-gray-100" />
        <div className="w-32 h-10 rounded-lg bg-gray-100" />
      </div>
    );
  }

  return (
    <div
      className="flex items-center space-x-2 md:space-x-4"
      suppressHydrationWarning
    >
      <div className="relative" ref={helpMenuRef}>
        <HydrationSafeButton
          onClick={() => setShowHelpMenu(!showHelpMenu)}
          className={`p-1.5 rounded-lg transition-all ${
            showHelpMenu
              ? "bg-blue-50 text-blue-600"
              : "hover:bg-blue-50 text-gray-400 hover:text-blue-600"
          }`}
          suppressHydrationWarning
        >
          <HelpCircle className="w-5 h-5 md:w-6 md:h-6" />
        </HydrationSafeButton>
        <AnimatePresence>
          {showHelpMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute right-0 top-12 w-60 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-[70] overflow-hidden"
            >
              <button
                onClick={handleStartTutorial}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-blue-50 transition-colors group"
                suppressHydrationWarning
              >
                <PlayCircle size={18} className="text-blue-600" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Watch Video</p>
                  <p className="text-[10px] text-gray-500">
                    Full video walkthrough
                  </p>
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative" ref={profileMenuRef}>
        <button
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          className="flex items-center space-x-2 md:space-x-3 cursor-pointer group p-1.5 rounded-lg hover:bg-gray-50 transition-colors"
          suppressHydrationWarning
        >
          <div className="relative w-6 h-6 md:w-8 md:h-8">
            <Image
              src="/Avatar (3).svg"
              alt="User Avatar"
              fill
              className="rounded-full object-cover"
            />
          </div>
          <div className="hidden md:block text-left min-w-0">
            <p className="text-sm font-semibold text-gray-800 leading-none truncate max-w-[120px]">
              {realUser?.fullName || " "}
            </p>
            <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 truncate max-w-[120px]">
              {orgName || roleName || " "}
            </p>
          </div>
          <ChevronDown
            className={`hidden md:block w-4 h-4 text-gray-500 transition-transform ${
              showProfileMenu ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {showProfileMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-100 py-3 z-[70]"
            >
              <div className="px-4 pb-3 border-b border-gray-50 text-left">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
                  Account
                </p>
                <p className="text-sm font-bold text-gray-900 truncate">
                  {realUser?.fullName}
                </p>
                <p className="text-[11px] text-gray-500">{realUser?.email}</p>
              </div>
              <div className="py-2">
                {orgName && (
                  <div className="px-4 py-2 flex items-center gap-3 hover:bg-gray-50">
                    <Building2 size={16} className="text-indigo-600" />
                    <div className="text-left min-w-0">
                      <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">
                        Organisation
                      </p>
                      <p className="text-xs font-bold text-gray-700 truncate">
                        {orgName}
                      </p>
                    </div>
                  </div>
                )}
                <div className="px-4 py-2 flex items-center gap-3 hover:bg-gray-50">
                  <ShieldCheck size={16} className="text-blue-600" />
                  <div className="text-left">
                    <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">
                      Role
                    </p>
                    <p className="text-xs font-bold text-gray-700 capitalize">
                      {roleName}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-2 flex items-center gap-3 hover:bg-gray-50">
                  <UserIcon size={16} className="text-emerald-600" />
                  <div className="text-left">
                    <p className="text-[9px] font-bold text-gray-400 uppercase leading-none mb-0.5">
                      User Type
                    </p>
                    <p className="text-xs font-bold text-gray-700">
                      {realUser?.userType?.replace(/_/g, " ") || "Standard"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export const MobileMenuButton = ({
  toggleSidebar,
}: {
  toggleSidebar: () => void;
}) => {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) {
    return <div className="lg:hidden p-2 rounded-lg w-9 h-9 bg-gray-100" />;
  }

  return (
    <button
      onClick={toggleSidebar}
      className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
      suppressHydrationWarning
    >
      <Menu className="h-5 w-5 text-gray-600" />
    </button>
  );
};

/** Optional helper if other screens need it */
export { readOrganizationName, readHasOrganization };