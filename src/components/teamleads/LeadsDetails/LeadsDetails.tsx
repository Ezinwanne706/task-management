// teamleads/LeadsDetails/LeadsDetails.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import ProfileOverview from './ProfileOverview';
import TeamMembers from './TeamMembers';
import Performance from './Performance';
import LeadsWorkspace from './LeadsWorkspace';
import Tasks from './Tasks';  // Ensure Tasks.tsx exists in this folder
import { Lead, mockLeads } from '../MockData';  // Fixed: lowercase 'mockData' to match file name

interface LeadsDetailsProps {
  leadId: number;
  onClose: () => void;
}

const USE_API = false;  // Ensure this is false for mock data

const LeadsDetails: React.FC<LeadsDetailsProps> = ({ leadId, onClose }) => {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'details' | 'profile' | 'team' | 'performance' | 'workspaces' | 'tasks'>('profile');  // Added 'tasks'

  useEffect(() => {
    console.log('LeadsDetails useEffect triggered with leadId:', leadId);  // Debug: Check leadId
    if (!leadId) {
      console.log('No leadId provided');
      setLoading(false);
      return;
    }
    if (USE_API) {
      console.log('Using API mode');  // Should not log if USE_API is false
      const fetchLead = async () => {
        try {
          const response = await fetch(`/api/leads/${leadId}`);
          if (!response.ok) throw new Error('Failed to fetch lead details');
          const data: Lead = await response.json();
          setLead(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
          setLoading(false);
        }
      };
      fetchLead();
    } else {
      console.log('Using mock data mode');  // Should log this
      console.log('mockLeads length:', mockLeads.length);  // Debug: Check if mockLeads is loaded
      const foundLead = mockLeads.find((l) => l.id === leadId);
      console.log('Found lead:', foundLead);  // Debug: Check if lead is found
      setLead(foundLead || null);
      setLoading(false);
    }
  }, [leadId]);

  if (loading) {
    console.log('Still loading...');  // Debug: If this logs, useEffect isn't completing
    return <div>Loading lead details...</div>;
  }
  if (error) return <div>Error: {error}</div>;
  if (!lead) {
    console.log('No lead found for id:', leadId);  // Debug: Lead not found
    return <div>Lead not found</div>;
  }

  return (
    <div className="w-full">  {/* Removed min-h-screen for flexible height in overlay */}
      <button 
        onClick={onClose} 
        className="mb-4 ml-auto flex px-4 py-2 text-grey-400 items-center" 
      >
        <X className="h-4 w-4" />
      </button>

      
      {/* Combined div for lead info and buttons */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        {/* Lead info inside the combined div */}
        <div className="mb-4">
          <p className="text-gray-800 font-semibold"><strong>Name:</strong> {lead.name}</p>
          <p className="text-gray-600"><strong>Department:</strong> {lead.role}</p>
          <p className="text-gray-600"><strong>Role:</strong> {lead.role}</p>
        </div>
        
        {/* Buttons inside the same combined div */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCurrentView('profile')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Profile Overview
          </button>
          <button
            onClick={() => setCurrentView('tasks')}  // Now functional
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Tasks
          </button>
          <button
            onClick={() => setCurrentView('workspaces')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Workspaces
          </button>
          <button
            onClick={() => setCurrentView('team')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Team
          </button>
          <button
            onClick={() => setCurrentView('performance')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Performance
          </button>
        </div>
      </div>
      
      {/* View content starts here (after the combined div) */}
      {currentView === 'profile' && (
        <ProfileOverview lead={lead} onClose={() => setCurrentView('details')} setCurrentView={setCurrentView} />
      )}
      {currentView === 'team' && (
        <TeamMembers lead={lead} onClose={() => setCurrentView('details')} setCurrentView={setCurrentView} />
      )}
      {currentView === 'performance' && (
        <Performance lead={lead} onClose={() => setCurrentView('details')} setCurrentView={setCurrentView} />
      )}
      {currentView === 'workspaces' && (
        <LeadsWorkspace lead={lead} onClose={() => setCurrentView('details')} setCurrentView={setCurrentView} />
      )}
      {currentView === 'tasks' && (  // New view
        <Tasks lead={lead} onClose={() => setCurrentView('details')} setCurrentView={setCurrentView} />
      )}
      {currentView === 'details' && (
        <>
          <p><strong>Role:</strong> {lead.role}</p>
          <p><strong>Members:</strong> {lead.members}</p>
          <p><strong>Active Projects:</strong> {lead.activeProjects}</p>
          <p><strong>Projects Overdue:</strong> {lead.projectsOverdue}</p>
          <p><strong>Completion Rate:</strong> {lead.completionRate}</p>
          <p>Coming SOON: Full details for this lead.</p>
        </>
      )}
    </div>
  );
};

export default LeadsDetails;