// TeamLeads.tsx
'use client';

import React, { useState } from 'react';
import LeadsStatus from './LeadsStatus';
import InviteLead from './InviteLead'; // Import the modal component

const TeamLeads: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  console.log('Modal open:', isModalOpen); // Debugging: Check if modal state changes

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="font-bold text-2xl text-black">Team Leads</h1>
            <p className="text-gray-400">Organisation-wide overview and team performance metrics</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-black hover:bg-black text-white font-bold py-2 px-4 rounded-lg"
          >
            + Invite Team Leads
          </button>
        </div>
        <LeadsStatus /> {/* Always render LeadsStatus */}
      </div>
      <InviteLead isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default TeamLeads;