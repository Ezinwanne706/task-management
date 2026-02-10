"use client";
import React from 'react';

const projects = [
  { name: "Redpay Mobile App", progress: 82, color: "bg-green-500" },
  { name: "Marketing Revamp", progress: 40, color: "bg-yellow-400" },
  { name: "Internal Audit", progress: 10, color: "bg-red-500" },
];

export const ProjectInsightsCard = () => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-full flex flex-col">
      <h3 className="text-[15px] font-bold text-gray-700 mb-8">Project-Level Insights</h3>
      
      <div className="space-y-8 flex-1 flex flex-col justify-center">
        {projects.map((project) => (
          <div key={project.name} className="flex items-center gap-4">
            <span className="text-[12px] font-medium text-gray-500 w-32 truncate">
              {project.name}
            </span>
            
            <div className="flex-1 bg-gray-100 rounded-full h-2 relative">
              <div
                className={`h-2 rounded-full ${project.color} transition-all duration-500`}
                style={{ width: `${project.progress}%` }}
              />
            </div>

            <span className="text-[12px] font-bold text-gray-700 w-8 text-right">
              {project.progress}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};