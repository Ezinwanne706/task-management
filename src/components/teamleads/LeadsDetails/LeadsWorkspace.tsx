// LeadsWorkspace.tsx
'use client';

import React from 'react';

interface Task {
  id: number;
  task: string;
  status: 'to-do' | 'in-progress' | 'completed';
  priority: 'low' | 'mid' | 'high';
  deadline: string;
}

interface Project {
  id: number;
  name: string;
  people: string[];
  tasks: Task[];
  progress: number;
  startDate: string;
  deadline: string;
}

interface Lead {
  id: number;
  name: string;
  role: string;
  members: number;
  activeProjects: number;
  projectsOverdue: number;
  completionRate: string;
  email: string;
  phone: string;
  state: string;
  country: string;
  teamMembers: { name: string; role: string }[];
  onTimeDelivery: string;
  efficiencyRate: string;
  projects: Project[];
}

interface LeadsWorkspaceProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: (view: string) => void;
}

const LeadsWorkspace: React.FC<LeadsWorkspaceProps> = ({ lead, onClose, setCurrentView }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Workspaces for {lead.name}</h2>
      {lead.projects.map((project) => {
        const totalTasks = project.tasks.length;
        const completedTasks = project.tasks.filter(t => t.status === 'completed').length;
        const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
        return (
          <div key={project.id} className="mb-6 p-4 border rounded-lg bg-gray-50">
            <h3 className="text-xl font-semibold mb-2">{project.name}</h3>
            <div className="mb-4">
              <p className="font-medium">People Involved:</p>
              <ul className="list-disc list-inside">
                {project.people.map((person, idx) => <li key={idx}>{person}</li>)}
              </ul>
            </div>
            <div className="mb-4">
              <p className="font-medium">Task Completion Progress</p>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div className="bg-blue-600 h-4 rounded-full" style={{ width: `${taskProgress}%` }}></div>
              </div>
              <p className="text-sm text-gray-600">{completedTasks} / {totalTasks} tasks completed ({taskProgress.toFixed(0)}%)</p>
            </div>
            <div className="mb-4">
              <h4 className="font-medium mb-2">Tasks</h4>
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="border border-gray-300 p-2">Task</th>
                    <th className="border border-gray-300 p-2">Status</th>
                    <th className="border border-gray-300 p-2">Priority</th>
                    <th className="border border-gray-300 p-2">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  {project.tasks.map((task) => (
                    <tr key={task.id}>
                      <td className="border border-gray-300 p-2">{task.task}</td>
                      <td className="border border-gray-300 p-2">{task.status}</td>
                      <td className="border border-gray-300 p-2">{task.priority}</td>
                      <td className="border border-gray-300 p-2">{task.deadline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mb-4">
              <p className="font-medium">Overall Project Progress</p>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div className="bg-green-600 h-4 rounded-full" style={{ width: `${project.progress}%` }}></div>
              </div>
              <p className="text-sm text-gray-600">{project.progress}%</p>
            </div>
            <div className="border-t pt-4">
              <p><strong>Start Date:</strong> {project.startDate}</p>
              <p><strong>Deadline:</strong> {project.deadline}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeadsWorkspace;