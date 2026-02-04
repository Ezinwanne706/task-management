'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';  // For the X close button

interface Lead {
  id: number;
  name: string;
  role: string;
  members: number;
  activeProjects: number;
  projectsOverdue: number;
  completionRate: string;
}

interface LeadsDetailsProps {
  leadId: number;
  onClose: () => void;  // Function to close the overlay
}

const USE_API = false;  // Set to true for API

const LeadsDetails: React.FC<LeadsDetailsProps> = ({ leadId, onClose }) => {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const mockLeads: Lead[] = [
    { id: 1, name: 'Team Alpha', role: 'Development', members: 5, activeProjects: 3, projectsOverdue: 1, completionRate: '85%' },
    { id: 2, name: 'Team Beta', role: 'Design', members: 4, activeProjects: 2, projectsOverdue: 0, completionRate: '92%' },
    { id: 3, name: 'Team Gamma', role: 'Marketing', members: 6, activeProjects: 4, projectsOverdue: 2, completionRate: '78%' },
    { id: 4, name: 'Team Delta', role: 'Operations', members: 3, activeProjects: 1, projectsOverdue: 0, completionRate: '95%' },
  ];

  useEffect(() => {
    if (!leadId) return;
    console.log('LeadsDetails: Fetching for id =', leadId);  // Debug
    if (USE_API) {
      const fetchLead = async () => {
        try {
          const response = await fetch(`/api/leads/${leadId}`);
          if (!response.ok) throw new Error('Failed to fetch lead details');
          const data: Lead = await response.json();
          setLead(data);
        } catch (err) {
          console.error('API Error:', err);  // Debug
          setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
          setLoading(false);
        }
      };
      fetchLead();
    } else {
      const foundLead = mockLeads.find((l) => l.id === leadId);
      console.log('Mock lead found:', foundLead);  // Debug
      setLead(foundLead || null);
      setLoading(false);
    }
  }, [leadId]);

  if (loading) return <div>Loading lead details...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!lead) return <div>Lead not found</div>;

  return (
    <div className="min-h-screen">
      <button
        onClick={onClose}
        className="mb-4 inline-block px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 flex items-center"
      >
        <X className="h-4 w-4" />  {/* X icon for close */}
      </button>
      <h1 className="text-2xl font-bold mb-4">Lead Details for {lead.name}</h1>
      
      {/* Added five buttons */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Profile Overview</button>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Tasks</button>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Workspace</button>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Team</button>
        <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Performance</button>
      </div>
      
      <p><strong>Role:</strong> {lead.role}</p>
      <p><strong>Members:</strong> {lead.members}</p>
      <p><strong>Active Projects:</strong> {lead.activeProjects}</p>
      <p><strong>Projects Overdue:</strong> {lead.projectsOverdue}</p>
      <p><strong>Completion Rate:</strong> {lead.completionRate}</p>
      <p>Coming SOON: Full details for this lead.</p>
    </div>
  );
};

export default LeadsDetails;