"use client";

import React from "react";

interface ProjectProgress {
  name: string;
  progress: number;
}

const projects: ProjectProgress[] = [
  { name: "Redpay Mobile App", progress: 82 },
  { name: "Marketing Revamp", progress: 40 },
  { name: "Internal Audit", progress: 10 },
];

const getProgressColor = (progress: number) => {
  if (progress >= 70) return "#22C556"; // Green
  if (progress >= 30) return "#FFCA28"; // Yellow
  return "#DC2626"; // Red
};

export const ProjectInsightsCard = () => {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm w-full max-w-md">
      <h3 className="text-[18px] font-medium text-[#3D3D3D] mb-8">
        Project-Level Insights
      </h3>

      <div className="space-y-6">
        {projects.map((project) => (
          <div key={project.name} className="flex items-center justify-between gap-4">
            {/* Project name - No truncation, sufficient width to show fully */}
            <span className="text-[14px] font-medium text-[#5D5D5D] whitespace-nowrap min-w-[150px]">
              {project.name}
            </span>

            {/* Progress bar container - Fixed width to match the screenshot look */}
            <div className="w-32 bg-[#F3F4F6] rounded-full h-[8px] overflow-hidden shrink-0">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{ 
                  width: `${project.progress}%`,
                  backgroundColor: getProgressColor(project.progress) 
                }}
              />
            </div>

            {/* Percentage display */}
            <span className="text-[14px] font-bold text-[#3D3D3D] w-10 text-right shrink-0">
              {project.progress}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};