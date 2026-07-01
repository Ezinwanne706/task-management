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
import { useUser } from "@/context/UserContext";

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     
    .replace(/[^\w-]+/g, '')  
    .replace(/--+/g, '-');    
};

export interface Project {
  id: string;
  title: string;
  description?: string;
  projectPriority: "HIGH" | "MEDIUM" | "LOW" | string;
  progress: number;
  slug: string; 
  deadline?: string;
  tasks: {
    total: number;
    completed: number;
    dueSoon: number;
  };
  notifications?: number;
  teamLeads: string[];
  members: any[];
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

const DUE_SOON_DAYS = 7;

export const ProjectProvider = ({ children }: { children: React.ReactNode }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setLoading] = useState(true);
  const { realUser } = useUser();
  
  const hasFetched = useRef(false);

  const fetchInitialProjects = useCallback(async () => {
    if (!realUser?.organizationId) return;
    
    setLoading(true);
    try {
      // One single network request to get the payload you provided
      const projectRes = await getProjectsAction({ 
        organizationId: realUser.organizationId, 
        pageSize: 100, 
        currentPage: 1 
      });

      // Handle both raw object response variations safely
      const responseData = projectRes?.data?.projects || projectRes?.data;

      if (projectRes?.success && Array.isArray(responseData)) {
        const optimizedProjects = responseData.map((p: any) => {
          const projectTitle = p.title || "Untitled Project";

          // 1. Calculate task stats instantly from the pre-attached array,
          // excluding soft-deleted tasks from every count.
          const rawTasks = Array.isArray(p.tasks) ? p.tasks : [];
          const activeTasks = rawTasks.filter((t: any) => t?.isDeleted !== true);
          const totalTasks = activeTasks.length;
          const completedTasks = activeTasks.filter(
            (t: any) => t?.isCompleted === true
          ).length;

          // "Due soon" = active, not-yet-completed tasks with a deadline
          // within the next N days (deleted tasks already excluded above).
          const now = new Date();
          const dueSoonCutoff = new Date(
            now.getTime() + DUE_SOON_DAYS * 24 * 60 * 60 * 1000
          );
          const dueSoonTasks = activeTasks.filter((t: any) => {
            if (t?.isCompleted === true || !t?.deadline) return false;
            const d = new Date(t.deadline);
            return d >= now && d <= dueSoonCutoff;
          }).length;

          // 2. Format member fallbacks for mapping displays
          const rawMembers = Array.isArray(p.members) ? p.members : [];

          return {
            ...p,
            title: projectTitle,
            slug: p.slug || `${slugify(projectTitle)}-${p.id.split('-').pop()?.toLowerCase()}`,
            description: p.description || "",
            deadline: p.deadline || p.dueDate || "",
            progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
            tasks: {
              total: totalTasks,
              completed: completedTasks,
              dueSoon: dueSoonTasks
            },
            // Maintain compatibility with your ProjectCard UI loops
            teamLeads: p.teamLeads || [],
            members: rawMembers
          };
        });

        setProjects(optimizedProjects);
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