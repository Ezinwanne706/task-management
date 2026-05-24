"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { getProjectsAction } from "@/actions/projects/getProject";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getMembers } from "@/actions/members/getMembers";
import { getUsersAction } from "@/actions/users/getAllUsers";
import { useUser } from "@/context/UserContext";

// --- Helper: Generate a URL-friendly slug ---
const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')  // Remove all non-word chars
    .replace(/--+/g, '-');    // Replace multiple - with single -
};

export interface Project {
  id: string;
  title: string;
  description?: string;
  projectPriority: "HIGH" | "MEDIUM" | "LOW" | string;
  progress: number;
  slug: string; // This will now hold the readable name
  deadline?: string;
  tasks: {
    total: number;
    completed: number;
    dueSoon: number;
  };
  notifications?: number;
  teamLeads: string[];
  [key: string]: any;
}

interface ProjectContextType {
  projects: Project[];
  isLoading: boolean;
  addProject: (newProject: Project) => void;
  updateProject: (id: string, updatedData: Partial<Project>) => void;
  removeProject: (id: string) => void;
  getProjectBySlug: (slug: string) => Project | undefined;
  refreshProjects: () => Promise<void>;
}

export const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider = ({ children }: { children: React.ReactNode }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setLoading] = useState(true);
  const { realUser } = useUser();
  
  const hasFetched = useRef(false);

  const fetchInitialProjects = useCallback(async () => {
    if (!realUser?.organizationId) return;
    
    setLoading(true);
    try {
      const [projectRes, usersRes] = await Promise.all([
        getProjectsAction(
          { 
          organizationId: realUser.organizationId, 
          pageSize: 100, 
          currentPage: 1 
        }
        ),
        getUsersAction({ pageSize: 100 }),
      ]);

      const systemUsers = usersRes?.success ? usersRes.data : [];

      if (projectRes?.success && Array.isArray(projectRes.data)) {
        const enrichedProjects = await Promise.all(
          projectRes.data.map(async (p: any) => {
            let taskStats = { total: 0, completed: 0, dueSoon: 0 };
            let progress = 0;
            let membersList: string[] = [];

            try {
              const [taskRes, membersRes] = await Promise.all([
                getTasksAction({ projectId: p.id, pageSize: 100 }),
                getMembers({ projectId: p.id, pageSize: 100 }),
              ]);

              const taskData: any = taskRes?.data;
              const taskList = Array.isArray(taskData) 
                ? taskData 
                : (taskData?.tasks || []);

              if (Array.isArray(taskList)) {
                const total = taskList.length;
                const completed = taskList.filter((t: any) => 
                  ["COMPLETED", "DONE"].includes(t?.taskStatus?.toUpperCase())
                ).length;
                
                taskStats = { total, completed, dueSoon: total - completed };
                progress = total > 0 ? Math.round((completed / total) * 100) : 0;
              }

              const memberData: any = membersRes?.data;
              if (membersRes?.success && Array.isArray(memberData)) {
                membersList = memberData
                  .filter((m: any) => m !== null)
                  .map((m: any) => {
                    const userMatch = systemUsers.find((u: any) => u.id === m?.userId);
                    if (userMatch) return `${userMatch.firstName} ${userMatch.lastName}`.trim();
                    return m?.user?.firstName ? `${m.user.firstName} ${m.user.lastName}` : "Team Member";
                  });
              }
            } catch (err) {
              console.error(`Failed to enrich project ${p.id}`, err);
            }

            const projectTitle = p.title || p.projectTitle || "Untitled Project";

            return {
              ...p,
              title: projectTitle,
              /** * FIXED SLUG LOGIC: 
               * Creates "get-monitors-9vcp" instead of the raw ID 
               */
              slug: p.slug || `${slugify(projectTitle)}-${p.id.split('-').pop()?.toLowerCase()}`,
              description: p.description || "",
              tasks: taskStats,
              progress: progress || p.progress || 0,
              teamLeads: membersList,
              deadline: p.deadline || p.endDate || "",
            };
          })
        );

        setProjects(enrichedProjects);
        hasFetched.current = true;
      }
    } catch (error) {
      console.error("Sync error:", error);
    } finally {
      setLoading(false);
    }
  }, [realUser?.organizationId]);

  useEffect(() => {
    if (realUser?.organizationId && !hasFetched.current) {
        fetchInitialProjects();
    }
  }, [realUser?.organizationId, fetchInitialProjects]);

  const addProject = (newProject: Project) => setProjects((prev) => [newProject, ...prev]);

  const updateProject = (id: string, updatedData: Partial<Project>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updatedData } : p)));
  };

  const removeProject = (id: string) => setProjects((prev) => prev.filter((p) => p.id !== id));

  const getProjectBySlug = (slugOrId: string) => {
    return projects.find((p) => 
        p.id === slugOrId || 
        p.slug?.toLowerCase() === slugOrId.toLowerCase()
    );
  };

  return (
    <ProjectContext.Provider 
      value={{ 
        projects, 
        isLoading, 
        addProject, 
        updateProject, 
        removeProject, 
        getProjectBySlug, 
        refreshProjects: fetchInitialProjects 
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) throw new Error("useProjects must be used within a ProjectProvider");
  return context;
};