'use client';

import React from 'react';
import LeadsStatus from './LeadsStatus';

const TeamLeads = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="font-bold text-2xl text-black">Team Leads</h1>
          <p className="text-gray-400">Organisation-wide overview and team performance metrics</p>
        </div>
        <LeadsStatus />
      </div>
    </div>
  );
};

export default TeamLeads;