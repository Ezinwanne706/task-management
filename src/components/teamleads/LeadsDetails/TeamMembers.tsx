'use client';

import React from 'react';


type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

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
}

interface TeamMembersProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;  // Updated from (view: string) => void to match LeadsDetails
}

const TeamMembers: React.FC<TeamMembersProps> = ({ lead, onClose, setCurrentView }) => {
  return (
    <div className="min-h-screen">
      {/* Removed h1 and lead info div (now in parent) */}
      
      {/* Team Members header and grid (starts immediately after buttons) */}
      <h2 className="text-xl font-semibold mb-4">All Team Members ({lead.teamMembers.length})</h2>
      <div className="border border-gray-300 rounded-lg p-4 bg-white">
        {lead.teamMembers.length > 0 ? (
          <div className="grid grid-cols-3 gap-4">
            {lead.teamMembers.map((member, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                <p className="font-medium text-gray-800">{member.name}</p>
                <p className="text-gray-600">{member.role}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No team members listed.</p>
        )}
      </div>
    </div>
  );
};

export default TeamMembers;