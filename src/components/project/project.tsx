"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown, ListFilter, Loader2 } from "lucide-react";
import ProjectDashboard from "@/components/project/project/ProjectDashboard";

import { useProjects } from "@/context/ProjectContext";
import { useUser } from "@/context/UserContext";

function ProjectContent() {
  const { projects, isLoading: projectsLoading } = useProjects();
  const { realUser: currentUser, isLoading: userLoading } = useUser();

  const searchParams = useSearchParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"all" | "my">("all");
  const [statusOpen, setStatusOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const statusRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const isInitialLoading = userLoading || projectsLoading;

  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "create") {
      router.push("/dashboard/project/create-project");
    }
  }, [searchParams, router]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isInitialLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--pt-bg)]">
        <Loader2 className="animate-spin text-[var(--pt-accent)]" size={40} />
        <p className="text-sm font-bold tracking-widest text-[var(--pt-muted)] uppercase">
          Syncing Workspace...
        </p>
      </div>
    );
  }

  if (projects.length > 0 && currentUser) {
    return (
      <ProjectDashboard activeTab={activeTab} setActiveTab={setActiveTab} />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--pt-bg)] py-6 text-[var(--pt-text)] sm:px-6 md:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2 sm:gap-3">
              <div className="relative h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10">
                <Image
                  src="/project.svg"
                  alt="Project icon"
                  fill
                  className="object-contain"
                  priority
                  sizes="40px"
                />
              </div>
              <h1 className="text-xl font-bold text-[var(--pt-text)] sm:text-2xl md:text-3xl">
                Projects
              </h1>
            </div>
            <p className="text-sm text-[var(--pt-muted)] sm:text-base">
              You&apos;re viewing projects across all departments
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <div ref={statusRef} className="relative w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setStatusOpen((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-2.5 text-sm font-medium text-[var(--pt-text)] shadow-sm hover:bg-[var(--pt-surface-hover)]"
              >
                <span className="flex items-center gap-2">
                  <ListFilter className="h-4 w-4" />
                  Status
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${statusOpen ? "rotate-180" : ""}`}
                />
              </button>
              {statusOpen && (
                <div className="absolute right-0 z-20 mt-2 w-48 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-lg">
                  {["All", "High", "Medium", "Low"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusOpen(false)}
                      className="w-full px-4 py-2 text-left text-sm text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link href="/dashboard/project/create-project">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--pt-text)] px-5 py-2.5 text-sm font-medium text-[var(--pt-bg)] shadow-sm hover:opacity-90"
              >
                + Create Project
              </button>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex items-center gap-6 border-b border-[var(--pt-border)]">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`relative pb-3 text-sm font-semibold ${
              activeTab === "all"
                ? "text-[var(--pt-accent)]"
                : "text-[var(--pt-muted)]"
            }`}
          >
            All Projects
            {activeTab === "all" && (
              <div className="absolute bottom-0 left-0 h-0.5 w-full bg-[var(--pt-accent)]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("my")}
            className={`relative pb-3 text-sm font-semibold ${
              activeTab === "my"
                ? "text-[var(--pt-accent)]"
                : "text-[var(--pt-muted)]"
            }`}
          >
            My Projects
            {activeTab === "my" && (
              <div className="absolute bottom-0 left-0 h-0.5 w-full bg-[var(--pt-accent)]" />
            )}
          </button>
        </div>

        {/* Empty State */}
        <div className="mt-16 flex min-h-[50vh] flex-col items-center justify-center text-center">
          <div className="relative mb-6 h-35 w-45">
            <Image
              src="/Emptyproject.svg"
              alt="No projects"
              fill
              className="object-contain opacity-90"
              priority
            />
          </div>
          <h2 className="text-base font-semibold text-[var(--pt-text)]">
            There is no ongoing project yet
          </h2>
          <p className="mt-2 max-w-sm text-sm text-[var(--pt-muted)]">
            Projects will be shown here once created
          </p>
          <Link href="/dashboard/project/create-project" className="mt-6">
            <button
              type="button"
              className="rounded-lg bg-[var(--pt-text)] px-6 py-3 text-sm font-medium text-[var(--pt-bg)] transition-all hover:opacity-90"
            >
              + Create Your First Project
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Project() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)]">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[var(--pt-accent)]" />
        </div>
      }
    >
      <ProjectContent />
    </Suspense>
  );
}
