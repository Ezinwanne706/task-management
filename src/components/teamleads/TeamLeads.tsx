'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation'; // Added this
import LeadsStatus from './LeadsStatus';
import InviteLead from './InviteTeamLead'; 

const TeamLeadsContent: React.FC = () => {
  const searchParams = useSearchParams(); // Hook to read URL
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  // Handle detection of autoOpen from URL
  useEffect(() => {
    setMounted(true);
    
    // Check if URL has ?autoOpen=true
    if (searchParams.get('autoOpen') === 'true') {
      setIsModalOpen(true);
    }
  }, [searchParams]); // Runs when component mounts or URL changes

  const handleInviteSuccess = () => {
    setRefreshKey(prev => prev + 1);
    console.log('Team lead invited successfully, refresh leads list');
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div id='teamleads' className="space-y-1">
              <h1 className="font-bold text-2xl md:text-3xl text-black">Team Leads</h1>
              <p className="text-gray-400 text-sm md:text-base">
                Organisation-wide overview and team performance metrics
              </p>
            </div>
            <div id='teamleads-invite'>
              <div className="w-full md:w-auto bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-5 rounded-lg transition-colors inline-block">
                + Invite Team Leads
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className=" flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div id='teamleads' className="space-y-1">
            <h1 className="font-bold text-2xl md:text-3xl text-black">Team Leads</h1>
            <p className="text-gray-400 text-sm md:text-base">
              Organisation-wide overview and team performance metrics
            </p>
          </div>
          <div id='teamleads-invite'>
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full md:w-auto bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-5 rounded-lg transition-colors flex items-center justify-center whitespace-nowrap"
              suppressHydrationWarning
            >
              + Invite Team Leads
            </button>
          </div>
        </div>

        <div className="w-full overflow-hidden">
          <LeadsStatus key={refreshKey} />
        </div>
      </div>

      <InviteLead 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleInviteSuccess}
      />
    </div>
  );
};

// Wrap in Suspense to prevent build-time errors with useSearchParams
const TeamLeads: React.FC = () => (
  <Suspense fallback={<div>Loading...</div>}>
    <TeamLeadsContent />
  </Suspense>
);

export default TeamLeads;