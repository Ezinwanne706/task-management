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
import ThemeToggle from "@/components/theme/ThemeToggle";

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
      className="hidden sm:flex items-center gap-2 min-w-0 max-w-[160px] md:max-w-[220px] rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-2.5 py-1.5"
      title={orgName}
    >
      <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--pt-accent)]" />
      <span className="truncate text-xs font-bold text-[var(--pt-text)]">
        {orgName}
      </span>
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
          className="absolute top-full right-0 left-0 z-[60] mt-2 overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-2xl"
        >
          {isSearching ? (
            <div className="flex justify-center p-4">
              <Loader2
                className="animate-spin text-[var(--pt-accent)]"
                size={18}
              />
            </div>
          ) : results.length > 0 ? (
            <div className="flex flex-col">
              <div className="max-h-[350px] overflow-y-auto py-1">
                {results.map((task) => {
                  const firstAssignee = task.assigneeIds?.[0];
                  const isAssignedToOther =
                    firstAssignee &&
                    String(firstAssignee) !== String(realUser?.userId);

                  return (
                    <div
                      key={task.id}
                      className="cursor-pointer border-b border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 transition-colors last:border-0 hover:bg-[var(--pt-surface-hover)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[var(--pt-text)]">
                          {task.title}
                        </p>
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-black tracking-tighter uppercase ${
                            task.taskType === "PERSONAL"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-purple-100 text-purple-700"
                          }`}
                        >
                          {task.taskType}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2">
                        <p className="text-[10px] font-bold whitespace-nowrap text-[var(--pt-muted)] uppercase">
                          {task.taskStatus?.replace(/_/g, " ")}
                        </p>
                        <span className="text-[10px] text-[var(--pt-muted)]">
                          •
                        </span>
                        <p className="text-[10px] font-bold tracking-tight text-blue-500 uppercase">
                          {task.taskPriority}
                        </p>
                        {isAssignedToOther && (
                          <>
                            <span className="text-[10px] text-[var(--pt-muted)]">
                              •
                            </span>
                            <p className="text-[10px] font-black whitespace-nowrap text-amber-600 uppercase">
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
                className="flex items-center justify-center gap-2 border-t border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-3 text-[11px] font-black text-[var(--pt-text)] uppercase transition-all hover:bg-[var(--pt-text)] hover:text-[var(--pt-surface)]"
              >
                View All Tasks <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="p-4 text-center text-xs font-medium text-[var(--pt-muted)]">
              No tasks found
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (!isHydrated) {
    return (
      <div
        ref={searchRef}
        className="flex w-full max-w-xs items-center xl:max-w-sm"
      >
        <div className="relative hidden w-full lg:block">
          <div className="h-10 w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-2.5 pr-10 pl-10 text-sm" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={searchRef}
      className="flex w-full max-w-xs items-center xl:max-w-sm"
      suppressHydrationWarning
    >
      {!isSearchExpanded && (
        <button
          type="button"
          onClick={() => setIsSearchExpanded(true)}
          className="rounded-lg p-2 hover:bg-[var(--pt-surface-hover)] lg:hidden"
        >
          <Search className="h-4 w-4 text-[var(--pt-muted)]" />
        </button>
      )}

      <div className="relative hidden w-full lg:block">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pt-muted)]" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search for tasks"
          className="w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-2.5 pr-10 pl-10 text-sm text-[var(--pt-text)] transition-colors focus:ring-2 focus:ring-[var(--pt-accent)] focus:outline-none"
        />
        {searchTerm ? (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <ListFilter className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 cursor-pointer text-[var(--pt-muted)] hover:text-[var(--pt-text)]" />
        )}
        <ResultsDropdown />
      </div>

      <AnimatePresence>
        {isSearchExpanded && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="fixed inset-x-0 top-0 z-[100] flex h-16 items-center bg-[var(--pt-surface)] px-4 shadow-md lg:hidden"
          >
            <div className="relative flex w-full items-center">
              <Search className="absolute left-3 h-4 w-4 text-[var(--pt-muted)]" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-full border-none bg-[var(--pt-surface-hover)] py-2.5 pr-10 pl-10 text-sm text-[var(--pt-text)] focus:ring-0"
              />
              <button
                type="button"
                onClick={() => {
                  if (searchTerm) clearSearch();
                  else setIsSearchExpanded(false);
                }}
                className="absolute right-3 p-1"
              >
                <X className="h-5 w-5 text-[var(--pt-muted)]" />
              </button>
              <div className="absolute top-full right-0 left-0 mt-2">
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
    void fetchRoleName();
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
        <div className="h-8 w-8 rounded-lg bg-[var(--pt-surface-hover)]" />
        <div className="h-8 w-8 rounded-lg bg-[var(--pt-surface-hover)]" />
        <div className="h-10 w-32 rounded-lg bg-[var(--pt-surface-hover)]" />
      </div>
    );
  }

  return (
    <div
      className="flex items-center space-x-2 md:space-x-4"
      suppressHydrationWarning
    >
      {/* Help */}
      <div className="relative" ref={helpMenuRef}>
        <HydrationSafeButton
          onClick={() => setShowHelpMenu(!showHelpMenu)}
          className={`rounded-lg p-1.5 transition-all ${
            showHelpMenu
              ? "bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
              : "text-[var(--pt-muted)] hover:bg-[var(--pt-accent-soft)] hover:text-[var(--pt-accent)]"
          }`}
        >
          <HelpCircle className="h-5 w-5 md:h-6 md:w-6" />
        </HydrationSafeButton>
        <AnimatePresence>
          {showHelpMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute top-12 right-0 z-[70] w-60 overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2 shadow-2xl"
            >
              <button
                type="button"
                onClick={handleStartTutorial}
                className="group flex w-full items-center gap-3 px-4 py-3 text-sm text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-accent-soft)]"
              >
                <PlayCircle size={18} className="text-[var(--pt-accent)]" />
                <div className="text-left">
                  <p className="font-semibold text-[var(--pt-text)]">
                    Watch Video
                  </p>
                  <p className="text-[10px] text-[var(--pt-muted)]">
                    Full video walkthrough
                  </p>
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Theme toggle — sibling of profile, not nested in a broken div */}
      <ThemeToggle />

      {/* Profile */}
      <div className="relative" ref={profileMenuRef}>
        <button
          type="button"
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          className="flex cursor-pointer items-center space-x-2 rounded-lg p-1.5 transition-colors group hover:bg-[var(--pt-surface-hover)] md:space-x-3"
        >
          <div className="relative h-6 w-6 md:h-8 md:w-8">
            <Image
              src="/Avatar (3).svg"
              alt="User Avatar"
              fill
              className="rounded-full object-cover"
            />
          </div>
          <div className="hidden min-w-0 text-left md:block">
            <p className="max-w-[120px] truncate text-sm leading-none font-semibold text-[var(--pt-text)]">
              {realUser?.fullName || " "}
            </p>
            <p className="mt-1 max-w-[120px] truncate text-[10px] font-bold text-[var(--pt-muted)] uppercase">
              {orgName || roleName || " "}
            </p>
          </div>
          <ChevronDown
            className={`hidden h-4 w-4 text-[var(--pt-muted)] transition-transform md:block ${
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
              className="absolute top-full right-0 z-[70] mt-2 w-64 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-3 shadow-2xl"
            >
              <div className="border-b border-[var(--pt-border)] px-4 pb-3 text-left">
                <p className="mb-1 text-[10px] font-black tracking-widest text-[var(--pt-muted)] uppercase">
                  Account
                </p>
                <p className="truncate text-sm font-bold text-[var(--pt-text)]">
                  {realUser?.fullName}
                </p>
                <p className="text-[11px] text-[var(--pt-muted)]">
                  {realUser?.email}
                </p>
              </div>
              <div className="py-2">
                {orgName && (
                  <div className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--pt-surface-hover)]">
                    <Building2 size={16} className="text-indigo-600" />
                    <div className="min-w-0 text-left">
                      <p className="mb-0.5 text-[9px] font-bold leading-none text-[var(--pt-muted)] uppercase">
                        Organisation
                      </p>
                      <p className="truncate text-xs font-bold text-[var(--pt-text)]">
                        {orgName}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--pt-surface-hover)]">
                  <ShieldCheck size={16} className="text-[var(--pt-accent)]" />
                  <div className="text-left">
                    <p className="mb-0.5 text-[9px] font-bold leading-none text-[var(--pt-muted)] uppercase">
                      Role
                    </p>
                    <p className="text-xs font-bold text-[var(--pt-text)] capitalize">
                      {roleName}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--pt-surface-hover)]">
                  <UserIcon size={16} className="text-emerald-600" />
                  <div className="text-left">
                    <p className="mb-0.5 text-[9px] font-bold leading-none text-[var(--pt-muted)] uppercase">
                      User Type
                    </p>
                    <p className="text-xs font-bold text-[var(--pt-text)]">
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
    return (
      <div className="h-9 w-9 rounded-lg bg-[var(--pt-surface-hover)] p-2 lg:hidden" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleSidebar}
      className="rounded-lg p-2 hover:bg-[var(--pt-surface-hover)] lg:hidden"
    >
      <Menu className="h-5 w-5 text-[var(--pt-muted)]" />
    </button>
  );
};

export { readOrganizationName, readHasOrganization };