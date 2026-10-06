"use client";

import {
  ChevronDown,
  ListFilter,
  Users,
  ChevronLeft,
  ChevronRight,
  Check,
  Search,
  Loader2,
} from "lucide-react";
import ProjectCard from "./projectCard";
import Link from "next/link";
import Image from "next/image";
import { useProjects } from "@/context/ProjectContext";
import { useEffect, useMemo, useState, ReactElement } from "react";
import { useUser } from "@/context/UserContext";
import { getUsersAction } from "@/actions/users/getAllUsers";

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

interface ProjectDashboardProps {
  activeTab: "all" | "my";
  setActiveTab: (tab: "all" | "my") => void;
}

const ProjectDashboard: React.FC<ProjectDashboardProps> = ({
  activeTab,
  setActiveTab,
}): ReactElement => {
  const { projects, isLoading: isProjectsLoading } = useProjects();
  const { realUser } = useUser();

  const [userDirectory, setUserDirectory] = useState<Record<string, string>>(
    {},
  );
  const [isUsersLoading, setIsUsersLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 8;

  const isLoading = isProjectsLoading || isUsersLoading;

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, priorityFilter, searchTerm]);

  // Fetch the user list context dynamically to resolve name displays inside ProjectCard mapping
  useEffect(() => {
    async function loadUserDirectory() {
      setIsUsersLoading(true);
      try {
        const usersResponse = await getUsersAction({ pageSize: 100 });
        if (usersResponse?.success && Array.isArray(usersResponse.data)) {
          const directory: Record<string, string> = {};
          usersResponse.data.forEach((u: any) => {
            if (u?.id) {
              directory[u.id] =
                `${u.firstName || ""} ${u.lastName || ""}`.trim();
            }
          });
          setUserDirectory(directory);
        }
      } catch (err) {
        console.error(
          "Failed to build workspace user directory directory map:",
          err,
        );
      } finally {
        setIsUsersLoading(false);
      }
    }
    loadUserDirectory();
  }, []);

  // 1. GET ALL PROJECTS WITHIN THE ORGANISATION
  const orgProjects = useMemo(() => {
    const allProjects = Array.isArray(projects) ? projects : [];
    if (!realUser?.organizationId) return allProjects;

    return allProjects.filter(
      (p) => String(p.organizationId) === String(realUser.organizationId),
    );
  }, [projects, realUser?.organizationId]);

  // 2. APPLY SUB-FILTERS (MY PROJECTS, PRIORITY, & TEXT SEARCH) WITH ENRICHMENT MAPPING
  const filteredProjects = useMemo(() => {
    let result = [...orgProjects];

    // "MY PROJECTS" FILTER (Created By Me)
    if (activeTab === "my" && realUser?.userId) {
      result = result.filter(
        (p) => String(p.createdBy) === String(realUser.userId),
      );
    }

    // PRIORITY FILTER
    if (priorityFilter !== "All") {
      result = result.filter(
        (p) =>
          p.projectPriority?.toString().toUpperCase() ===
          priorityFilter.toUpperCase(),
      );
    }

    // SEARCH TERM TEXT FILTER
    if (searchTerm.trim() !== "") {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query),
      );
    }

    return result.map((p: any) => {
      const projectTitle = p.title || "Untitled Project";

      let taskStructure = p.tasks;
      if (Array.isArray(p.tasks)) {
        const total = p.tasks.length;
        const completed = p.tasks.filter((t: any) =>
          ["COMPLETED", "DONE"].includes(t?.taskStatus?.toUpperCase()),
        ).length;
        taskStructure = {
          total,
          completed,
          dueSoon: Math.max(0, total - completed),
        };
      }

      return {
        ...p,
        title: projectTitle,
        slug:
          p.slug ||
          `${slugify(projectTitle)}-${p.id.split("-").pop()?.toLowerCase()}`,
        description: p.description || "",
        deadline: p.deadline || p.dueDate || "",
        progress:
          taskStructure?.total > 0
            ? Math.round((taskStructure.completed / taskStructure.total) * 100)
            : p.progress || 0,
        tasks: taskStructure || { total: 0, completed: 0, dueSoon: 0 },
        members: Array.isArray(p.members) ? p.members : [],
      };
    });
  }, [orgProjects, activeTab, realUser?.userId, priorityFilter, searchTerm]);

  const totalCount = filteredProjects.length;
  const totalPages = Math.ceil(totalCount / projectsPerPage) || 1;
  const currentProjects = filteredProjects.slice(
    (currentPage - 1) * projectsPerPage,
    currentPage * projectsPerPage,
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--pt-bg)] p-5 text-[var(--pt-text)]">
      {/* Header Section */}
      <div className="mb-6 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-lg bg-[var(--pt-accent)] p-2">
              <Users size={20} className="text-white" />
            </div>
            <h1 className="text-2xl font-black text-[var(--pt-text)]">
              Projects
            </h1>
          </div>
        </div>

        <div className="relative flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--pt-muted)]" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2.5 pr-4 pl-10 text-sm font-medium text-[var(--pt-text)] shadow-sm transition-all outline-none placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
            />
          </div>

          <div className="flex gap-3">
            <div className="relative">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex h-full items-center gap-2 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2.5 text-sm font-bold text-[var(--pt-text)] shadow-sm transition-colors hover:bg-[var(--pt-surface-hover)]"
              >
                <ListFilter size={18} />
                {priorityFilter === "All" ? "Priority" : priorityFilter}
                <ChevronDown size={16} />
              </button>

              {isFilterOpen && (
                <div className="absolute right-0 z-[100] mt-2 w-48 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-xl">
                  {["All", "HIGH", "MEDIUM", "LOW"].map((p) => (
                    <button
                      key={p}
                      onClick={() => {
                        setPriorityFilter(p);
                        setIsFilterOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-4 py-3 text-sm font-medium text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
                    >
                      {p}{" "}
                      {priorityFilter === p && (
                        <Check size={14} className="text-[var(--pt-accent)]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link href="/dashboard/project/create-project">
              <button className="h-full rounded-xl bg-[var(--pt-btn-primary)] px-5 py-2.5 text-sm font-bold whitespace-nowrap text-[var(--pt-btn-primary-text)] shadow-sm transition-colors hover:bg-[var(--pt-btn-primary-hover)]">
                + Create Project
              </button>
            </Link>
            <Link href="/dashboard/changeRequest/requestForm">
              <button className="h-full rounded-xl bg-[var(--pt-btn-primary)] px-5 py-2.5 text-sm font-bold whitespace-nowrap text-[var(--pt-btn-primary-text)] shadow-sm transition-colors hover:bg-[var(--pt-btn-primary-hover)]">
                + Change Request
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="mb-6 flex gap-6 border-b border-[var(--pt-border)]">
        <button
          onClick={() => setActiveTab("all")}
          className={`relative pb-3 text-sm font-bold transition-colors ${
            activeTab === "all"
              ? "text-[var(--pt-accent)]"
              : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          }`}
        >
          All Projects ({orgProjects.length})
          {activeTab === "all" && (
            <div className="absolute bottom-0 left-0 h-0.5 w-full bg-[var(--pt-accent)]" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("my")}
          className={`relative pb-3 text-sm font-bold transition-colors ${
            activeTab === "my"
              ? "text-[var(--pt-accent)]"
              : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          }`}
        >
          My Projects (
          {
            orgProjects.filter(
              (p) => String(p.createdBy) === String(realUser?.userId),
            ).length
          }
          )
          {activeTab === "my" && (
            <div className="absolute bottom-0 left-0 h-0.5 w-full bg-[var(--pt-accent)]" />
          )}
        </button>
      </div>

      {/* Grid Content / Loader Area */}
      <div className="flex-1">
        {isLoading ? (
          <div className="flex w-full items-center justify-center py-24">
            <Loader2
              className="animate-spin text-[var(--pt-accent)]"
              size={36}
            />
          </div>
        ) : currentProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentProjects.map((p, idx) => (
              <Link key={p.id || idx} href={`/dashboard/projects/${p.slug}`}>
                <ProjectCard project={p} userDirectory={userDirectory} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-16 flex flex-col items-center justify-center text-center">
            <div className="relative mb-6 h-32 w-48">
              <Image
                src="/Emptyproject.svg"
                alt="No projects"
                fill
                className="object-contain opacity-90"
              />
            </div>
            <h2 className="text-lg font-bold text-[var(--pt-text)]">
              {searchTerm.trim() !== ""
                ? "No matching results found"
                : activeTab === "my"
                  ? "You haven't created any projects yet"
                  : "There are no ongoing projects yet"}
            </h2>
            <p className="mt-2 max-w-sm text-sm font-medium text-[var(--pt-muted)]">
              {searchTerm.trim() !== ""
                ? "Try changing your search terms or priority options."
                : activeTab === "my"
                  ? "Projects you initiate will show up here."
                  : "Projects across your entire organization will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {!isLoading && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between border-t border-[var(--pt-border)] pt-6">
          <p className="text-sm font-medium text-[var(--pt-muted)]">
            Page{" "}
            <span className="font-bold text-[var(--pt-text)]">
              {currentPage}
            </span>{" "}
            of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)] disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)] disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDashboard;
