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
  if (progress >= 70) return "bg-brandGreen"; // green
  if (progress >= 30) return "bg-brandYellow"; // yellow
  return "bg-brandRed"; // red
};

export const ProjectInsightsCard = () => {
  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <h3 className="text-[18px] font-medium text-[#3D3D3D] mb-4">
        Project-Level Insights
      </h3>

      <div className="space-y-4">
        {projects.map((project) => (
          <div key={project.name} className="flex items-center gap-4">
            {/* Project name */}
            <span className="text-[12px] font-medium text-[#5D5D5D] w-[140px] truncate">
              {project.name}
            </span>

            {/* Progress bar */}
            <div className="flex-1 bg-[#F3F4F6] rounded-full h-[9px]">
              <div
                className={`h-[9px] rounded-full transition-all duration-300 ${getProgressColor(
                  project.progress
                )}`}
                style={{ width: `${project.progress}%` }}
              />
            </div>

            {/* Percentage */}
            <span className="text-[14px] font-medium text-[#3D3D3D] w-[40px] text-right">
              {project.progress}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
