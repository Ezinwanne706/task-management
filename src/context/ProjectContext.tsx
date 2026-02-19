'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Project {
  id: string;
  slug: string;
  projectName: string;
  description: string;
  priority: 'high' | 'mid' | 'low';
  deadline: string;
  teamLeads: string[];
  status: 'In Progress' | 'Completed' | 'On Hold';
  progress: number;
  tasks: {
    total: number;
    completed: number;
    ongoing: number;
    dueSoon: number;
  };
  createdAt: string;
  createdBy: {
    name: string;
    email: string;
    avatar: string;
  };
}

interface ProjectContextType {
  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'slug' | 'createdAt' | 'status' | 'progress' | 'tasks' | 'createdBy'>) => Project;
  getProjectBySlug: (slug: string) => Project | undefined;
  updateProjectProgress: (projectId: string, progress: number, tasks: Partial<Project['tasks']>) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>([]);

  // Load from localStorage on initial mount
  useEffect(() => {
    const savedProjects = localStorage.getItem('projects');
    if (savedProjects) {
      try {
        setProjects(JSON.parse(savedProjects));
      } catch (e) {
        console.error('Failed to parse projects from localStorage', e);
      }
    } else {
      // Add mock projects as initial data
      const mockProjects: Project[] = [
        {
          id: '1',
          slug: 'disbursement-solution',
          projectName: 'Disbursement Solution',
          description: 'This project focuses on designing and developing a streamlined platform that enables organizations to manage and automate fund disbursements efficiently.',
          priority: 'mid',
          deadline: '2025-10-28',
          teamLeads: ['chinedum.odii@redtechlimited.com', 'busola.alao@redtechlimited.com'],
          status: 'In Progress',
          progress: 92,
          tasks: {
            total: 25,
            completed: 20,
            ongoing: 3,
            dueSoon: 2
          },
          createdAt: '2024-01-15',
          createdBy: {
            name: 'Chinedum Odii',
            email: 'chinedum.odii@redtechlimited.com',
            avatar: '/Profile-3.svg'
          }
        },
        {
          id: '2',
          slug: 'redpay-mobile-app',
          projectName: 'Redpay Mobile App Second Version',
          description: 'Mobile application development for Redpay with enhanced features and better user experience.',
          priority: 'low',
          deadline: '2025-10-28',
          teamLeads: ['abigail.odutayo@redtechlimited.com'],
          status: 'In Progress',
          progress: 0,
          tasks: {
            total: 25,
            completed: 0,
            ongoing: 0,
            dueSoon: 0
          },
          createdAt: '2024-02-20',
          createdBy: {
            name: 'Abigail Odutayo',
            email: 'abigail.odutayo@redtechlimited.com',
            avatar: '/Profile.svg'
          }
        }
      ];
      setProjects(mockProjects);
      localStorage.setItem('projects', JSON.stringify(mockProjects));
    }
  }, []);

  // Save to localStorage whenever projects change
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem('projects', JSON.stringify(projects));
    }
  }, [projects]);

  const addProject = (projectData: Omit<Project, 'id' | 'slug' | 'createdAt' | 'status' | 'progress' | 'tasks' | 'createdBy'>) => {
  const id = Date.now().toString();
  const slug = projectData.projectName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');

  // Get current user from localStorage or use default
  let currentUser = {
    name: 'Chinedum Odii',
    email: 'chinedum.odii@redtechlimited.com',
    avatar: '/Profile-3.svg'
  };

  // Try to get user from localStorage
  if (typeof window !== 'undefined') {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        currentUser = {
          name: user.name,
          email: user.email,
          avatar: user.image || '/Profile.svg'
        };
      } catch (e) {
        console.error('Failed to parse user', e);
      }
    }
  }

  const newProject: Project = {
    id,
    slug,
    ...projectData,
    status: 'In Progress',
    progress: 0,
    tasks: {
      total: 0,
      completed: 0,
      ongoing: 0,
      dueSoon: 0
    },
    createdAt: new Date().toISOString().split('T')[0],
    createdBy: currentUser,
  };

  setProjects(prev => [newProject, ...prev]);
  return newProject;
};

  const getProjectBySlug = (slug: string) => {
    return projects.find(p => p.slug === slug);
  };

  const updateProjectProgress = (projectId: string, progress: number, tasks: Partial<Project['tasks']>) => {
    setProjects(prev => prev.map(project => 
      project.id === projectId 
        ? { 
            ...project, 
            progress, 
            tasks: { ...project.tasks, ...tasks }
          } 
        : project
    ));
  };

  return (
    <ProjectContext.Provider value={{ projects, addProject, getProjectBySlug, updateProjectProgress }}>
      {children}
    </ProjectContext.Provider>
  );
};