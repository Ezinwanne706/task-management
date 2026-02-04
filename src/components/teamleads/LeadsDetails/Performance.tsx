'use client';

import React from 'react';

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
}

interface PerformanceProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: (view: string) => void;
}

const Performance: React.FC<PerformanceProps> = ({ lead, onClose, setCurrentView }) => {
  // Helper function to render a progress bar
  const renderProgressBar = (label: string, percentage: string) => {
    const percentValue = parseInt(percentage.replace('%', ''), 10); // Extract numeric value
    return (
      <div className="mb-4 pb-4 border-b border-gray-300">  {/* Added bottom border instead of full border */}
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-800 font-medium">{label}</p>
          <p className="text-gray-800 font-medium">{percentage}</p>  {/* Percentage moved to the right */}
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-blue-500 h-4 rounded-full transition-all duration-300"
            style={{ width: `${percentValue}%` }}
          ></div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Performance Metrics header and content */}
      <h2 className="text-xl font-semibold mb-4">Performance Metrics</h2>
      <div className="space-y-0">  {/* Removed space-y-4 since borders are now bottom lines */}
        {/* Each category in its own div with bottom border */}
        <div>
          {renderProgressBar('On-time Delivery', lead.onTimeDelivery)}
        </div>
        <div>
          {renderProgressBar('Completion Rate', lead.completionRate)}
        </div>
        <div>
          {renderProgressBar('Efficiency Rate', lead.efficiencyRate)}
        </div>
      </div>
    </div>
  );
};

export default Performance;