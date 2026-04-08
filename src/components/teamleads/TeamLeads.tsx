/* eslint-disable react-hooks/set-state-in-effect */
// 'use client';

// import React, { useEffect, useState } from 'react';
// import LeadsStatus from './LeadsStatus';
// import InviteLead from './InviteTeamLead'; 

// const TeamLeads: React.FC = () => {
//   const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

//   return (
//     <div className="min-h-screen bg-gray-50 p-4 md:p-8">
//       <div className="flex flex-col gap-6">
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
//           <div id='teamleads' className="space-y-1">
//             <h1 className="font-bold text-2xl md:text-3xl text-black">Team Leads</h1>
//             <p className="text-gray-400 text-sm md:text-base">
//               Organisation-wide overview and team performance metrics
//             </p>
//           </div>
//           <div id='teamleads-invite'>
//             <button
//               onClick={() => setIsModalOpen(true)}
//               className="w-full md:w-auto bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-5 rounded-lg transition-colors flex items-center justify-center whitespace-nowrap"
//             >
//               + Invite Team Leads
//             </button>
//           </div>
//         </div>

//         <div className="w-full overflow-hidden">
//           <LeadsStatus />
//         </div>
//       </div>

//       <InviteLead isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
//     </div>
//   );
// };

// export default TeamLeads;

'use client';

import React, { useState, useEffect } from 'react';
import LeadsStatus from './LeadsStatus';
import InviteLead from './InviteTeamLead'; 

const TeamLeads: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  // Fix hydration issues by ensuring client-only rendering after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleInviteSuccess = () => {
    setRefreshKey(prev => prev + 1);
    console.log('Team lead invited successfully, refresh leads list');
  };

  if (!mounted) {
    // Return a minimal version for server-side rendering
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
            {/* <div id='teamleads-invite'>
              <div className="w-full md:w-auto bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-5 rounded-lg transition-colors inline-block">
                + Invite Team Leads
              </div>
            </div> */}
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
          {/* <div id='teamleads-invite'>
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full md:w-auto bg-black hover:bg-gray-800 text-white font-bold py-2.5 px-5 rounded-lg transition-colors flex items-center justify-center whitespace-nowrap"
              suppressHydrationWarning // Add this to ignore extension-added attributes
            >
              + Invite Team Leads
            </button>
          </div> */}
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

export default TeamLeads;