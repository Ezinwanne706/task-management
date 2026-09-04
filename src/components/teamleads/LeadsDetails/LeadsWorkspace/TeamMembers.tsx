'use client';

import React from 'react';

type ViewType = 'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks';
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface Lead {
  id: number;
  name: string;
  role: string;
  teamMembers: { name: string; role: string }[];
}

interface TeamMembersProps {
  lead: Lead;
  onClose: () => void;
  setCurrentView: SetCurrentView;
}

const TeamMembers: React.FC<TeamMembersProps> = ({ lead, onClose, setCurrentView }) => {
  return (
    <div className="min-h-screen pb-10">
      <h2 className="text-xl font-semibold mb-6 text-gray-900">
        All Team Members ({lead.teamMembers.length})
      </h2>

      <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
        {lead.teamMembers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
            {lead.teamMembers.map((member, index) => (
              <div 
                key={index} 
                className="p-5 border border-gray-100 rounded-xl bg-gray-50/50 flex flex-col justify-center min-h-[100px] min-w-0"
              >
          
                <p className="font-bold text-gray-800 text-base break-words leading-tight">
                  {member.name}
                </p>
                <p className="text-gray-500 text-sm mt-2 font-medium">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-gray-400 italic">No team members listed.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamMembers;