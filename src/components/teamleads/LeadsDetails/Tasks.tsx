// teamleads/LeadsDetails/Tasks.tsx
'use client';

import React from 'react';
import { Lead } from '../MockData';  // Import from parent directory

interface TasksProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: (view: string) => void;
}

const Tasks: React.FC<TasksProps> = ({ lead, onClose, setCurrentView }) => {
  // Collect all tasks from the lead's projects
  const allTasks = lead.projects.flatMap(project => project.tasks);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Tasks for {lead.name}</h2>
      {allTasks.length === 0 ? (
        <p>No tasks available.</p>
      ) : (
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-gray-300 p-2">Task</th>
              <th className="border border-gray-300 p-2">Status</th>
              <th className="border border-gray-300 p-2">Type</th>
              <th className="border border-gray-300 p-2">Priority</th>
              <th className="border border-gray-300 p-2">Deadline</th>
            </tr>
          </thead>
          <tbody>
            {allTasks.map((task) => (
              <tr key={task.id}>
                <td className="border border-gray-300 p-2">{task.task}</td>
                <td className="border border-gray-300 p-2">{task.status}</td>
                <td className="border border-gray-300 p-2">{task.type}</td>
                <td className="border border-gray-300 p-2">{task.priority}</td>
                <td className="border border-gray-300 p-2">{task.deadline}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Tasks;