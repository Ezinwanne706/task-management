'use client';

import React, { useState } from 'react';
import LeadsStatus from './LeadsStatus';
import InviteLead from './InviteLead'; // Import the modal component

const TeamLeads: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="flex flex-col gap-6">
        {/* Header Section: Stack on mobile, side-by-side on md+ screens */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h1 className="font-bold text-2xl md:text-3xl text-black">Team Leads</h1>
            <p className="text-gray-400 text-sm md:text-base">
              Organisation-wide overview and team performance metrics
            </p>
          </div>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-5 rounded-lg transition-colors flex items-center justify-center whitespace-nowrap"
          >
            + Invite Team Leads
          </button>
        </div>

        {/* Status Section */}
        <div className="w-full overflow-hidden">
          <LeadsStatus />
        </div>
      </div>

      {/* Modal */}
      <InviteLead isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default TeamLeads;