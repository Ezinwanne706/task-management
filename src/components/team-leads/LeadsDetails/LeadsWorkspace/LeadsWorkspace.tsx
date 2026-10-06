"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import WorkspacePage from "@/components/team-leads/LeadsDetails/LeadsWorkspace/WorkspacePage";
import { getMembers } from "@/actions/members/getMembers";
import { getProjectsAction } from "@/actions/projects/getProject";
import { getUsersAction } from "@/actions/users/getAllUsers";

interface LeadsWorkspaceProps {
  lead: any;
  onClose?: () => void;
  setCurrentView?: (view: any) => void;
}

const LeadsWorkspace: React.FC<LeadsWorkspaceProps> = ({
  lead,
  onClose,
  setCurrentView,
}) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [userNameCache, setUserNameCache] = useState<Record<string, string>>(
    {},
  );

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const leadId = lead?.id;
  const orgId = lead?.organizationId;

  useEffect(() => {
    async function loadInitialData() {
      if (!leadId) return;
      setIsLoading(true);
      try {
        const [membersRes, projectsRes, usersRes] = await Promise.all([
          getMembers({ userId: leadId.toString(), pageSize: 100 }),
          getProjectsAction({
            organizationId: orgId,
            pageSize: 100,
            currentPage: 1,
          }),
          getUsersAction({ pageSize: 100 }),
        ]);

        const initialCache: Record<string, string> = {};
        if (usersRes.success) {
          usersRes.data.forEach((u: any) => {
            initialCache[String(u.id)] =
              `${u.firstName || ""} ${u.lastName || ""}`.trim();
          });
          setUserNameCache(initialCache);
        }

        if (membersRes.success && projectsRes.success) {
          const assignedIds = new Set(
            membersRes.data.map((m: any) => String(m.projectId)),
          );
          const filtered = (projectsRes.data || []).filter((p: any) =>
            assignedIds.has(String(p.id || p.projectId)),
          );

          setProjects(filtered);
        }
      } catch (err) {
        console.error("Workspace Load Error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialData();
  }, [leadId, orgId]);

  const totalPages = Math.ceil(projects.length / itemsPerPage);

  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return projects.slice(startIndex, startIndex + itemsPerPage);
  }, [projects, currentPage, itemsPerPage]);

  const handleToggle = async (projectId: string) => {
    const isExpanding = !expanded[projectId];
    setExpanded((prev) => ({ ...prev, [projectId]: isExpanding }));

    if (isExpanding) {
      try {
        const rosterRes = await getMembers({ projectId, pageSize: 100 });
        if (rosterRes.success) {
          setProjects((prev) =>
            prev.map((p) => {
              const currentPId = String(p.id || p.projectId);
              if (currentPId === projectId) {
                return {
                  ...p,
                  members: rosterRes.data.map((m: any) => ({
                    id: m.userId,
                    name: userNameCache[m.userId] || "Team Member",
                  })),
                };
              }
              return p;
            }),
          );
        }
      } catch (err) {
        console.error("Roster Fetch Error:", err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <Loader2 className="animate-spin text-[var(--pt-accent)]" size={32} />
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--pt-muted)]">
          Syncing Workspaces...
        </p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in space-y-4 duration-500">
      {paginatedProjects.length > 0 ? (
        <>
          <div className="space-y-4">
            {paginatedProjects.map((project) => (
              <WorkspacePage
                key={project.id || project.projectId}
                project={project}
                leadId={leadId}
                expanded={!!expanded[project.id || project.projectId]}
                onToggle={() =>
                  handleToggle(String(project.id || project.projectId))
                }
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] px-2 py-4 shadow-sm">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-accent)] disabled:opacity-30 disabled:hover:text-[var(--pt-muted)]"
              >
                <ChevronLeft size={18} /> Previous
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded-lg text-xs font-bold transition-all ${
                        currentPage === page
                          ? "bg-[var(--pt-accent)] text-white shadow-md"
                          : "border border-[var(--pt-border)] bg-[var(--pt-surface)] text-[var(--pt-muted)] hover:bg-[var(--pt-surface-hover)]"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="flex items-center gap-1 px-3 py-1.5 text-sm font-semibold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-accent)] disabled:opacity-30 disabled:hover:text-[var(--pt-muted)]"
              >
                Next <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-12 text-center">
          <AlertCircle className="text-[var(--pt-muted)]" size={40} />
          <p className="font-medium italic text-[var(--pt-muted)]">
            No Projects found for this user.
          </p>
        </div>
      )}
    </div>
  );
};

export default LeadsWorkspace;