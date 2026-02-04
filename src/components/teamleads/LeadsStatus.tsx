'use client';

import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';  // Added X for close button
import { motion } from 'framer-motion';  // For the slide animation in the overlay
import LeadsDetails from './LeadsDetails';  // Import the LeadsDetails component (adjust path if needed)

interface Lead {
  id: number;
  name: string;
  role: string;
  members: number;
  activeProjects: number;
  projectsOverdue: number;
  completionRate: string;
}

const USE_API = false;  // Set to true for API

const LeadsStatus: React.FC = () => {
  const [leadsnames, setLeadsnames] = useState<Lead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [filter, setFilter] = useState<string>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);  // State for overlay

  const mockLeads: Lead[] = [
    { id: 1, name: 'Team Alpha', role: 'Development', members: 5, activeProjects: 3, projectsOverdue: 1, completionRate: '85%' },
    { id: 2, name: 'Team Beta', role: 'Design', members: 4, activeProjects: 2, projectsOverdue: 0, completionRate: '92%' },
    { id: 3, name: 'Team Gamma', role: 'Marketing', members: 6, activeProjects: 4, projectsOverdue: 2, completionRate: '78%' },
    { id: 4, name: 'Team Delta', role: 'Operations', members: 3, activeProjects: 1, projectsOverdue: 0, completionRate: '95%' },
  ];

  useEffect(() => {
    if (USE_API) {
      const fetchLeads = async () => {
        try {
          const response = await fetch('/api/leads');
          if (!response.ok) throw new Error('Failed to fetch leads');
          const data: Lead[] = await response.json();
          setLeadsnames(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
          setLoading(false);
        }
      };
      fetchLeads();
    } else {
      setLeadsnames(mockLeads);
      setLoading(false);
    }
  }, []);

  const filteredLeads = leadsnames.filter((lead) => {
    const matchesSearch = searchTerm === '' ||
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'All' || lead.role === filter;
    return matchesSearch && matchesFilter;
  });

  if (loading) return <div>Loading leads...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="bg-white p-4 md:p-6 rounded-xl relative">  {/* Added relative for overlay positioning */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-black flex-shrink-0">Team Leads</h2>
        <div className="flex flex-col sm:flex-row items-end sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search name, department, role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full py-3 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
          </div>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="flex items-center px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 whitespace-nowrap w-full sm:w-auto justify-center sm:justify-start"
          >
            All Roles <span className="ml-1">▼</span>
          </button>
          {isFilterOpen && (
            <div className="absolute top-full right-0 w-56 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
              <button className="block w-full px-4 py-2 text-left hover:bg-gray-100 whitespace-nowrap" onClick={() => { setFilter('All'); setIsFilterOpen(false); }}>All</button>
              <button className="block w-full px-4 py-2 text-left hover:bg-gray-100 whitespace-nowrap" onClick={() => { setFilter('Development'); setIsFilterOpen(false); }}>Development</button>
              <button className="block w-full px-4 py-2 text-left hover:bg-gray-100 whitespace-nowrap" onClick={() => { setFilter('Design'); setIsFilterOpen(false); }}>Design</button>
              <button className="block w-full px-4 py-2 text-left hover:bg-gray-100 whitespace-nowrap" onClick={() => { setFilter('Marketing'); setIsFilterOpen(false); }}>Marketing</button>
              <button className="block w-full px-4 py-2 text-left hover:bg-gray-100 whitespace-nowrap" onClick={() => { setFilter('Operations'); setIsFilterOpen(false); }}>Operations</button>
            </div>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredLeads.map((lead) => (
          <div key={lead.id} className="border border-gray-300 rounded-lg p-4 bg-gray-50 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{lead.name}</h3>
            <p className="text-gray-600 mb-2">Role: {lead.role}</p>
            <div className="flex items-center space-x-2 text-gray-600 mb-2">
              <span>Members: {lead.members}</span>
              <span className="border-l border-gray-400 h-4"></span>
              <span>Active Projects: {lead.activeProjects}</span>
              <span className="border-l border-gray-400 h-4"></span>
              <span>Projects Overdue: {lead.projectsOverdue}</span>
            </div>
            <div className="mb-4">
              <p className="text-gray-600 mb-1">Completion Rate</p>
              <div className="w-48 bg-gray-200 rounded-full h-6 relative">
                <div className="bg-blue-600 h-6 rounded-full flex items-center justify-end pr-2" style={{ width: `${parseInt(lead.completionRate)}%` }}>
                  <span className="text-xs text-white font-medium">{lead.completionRate}</span>
                </div>
              </div>
            </div>
            {/* Changed from Link to button to trigger overlay */}
            <button
              onClick={() => setSelectedLeadId(lead.id)}
              className="inline-block px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              View More
            </button>
          </div>
        ))}
      </div>

      {/* Backdrop with blur (no darkening) when overlay is open */}
      {selectedLeadId && (
        <div className="fixed inset-0 backdrop-blur-sm z-40" onClick={() => setSelectedLeadId(null)} />
      )}

      {/* Overlay for LeadsDetails */}
      {selectedLeadId && (
        <motion.div
          className="fixed top-0 right-0 w-4/5 h-full bg-white p-4 md:p-6 rounded-xl text-black shadow-lg z-50"  // Increased width to 80% (w-4/5)
          initial={{ x: '100%' }}  // Start off-screen to the right
          animate={{ x: '20%' }}  // Slide in to 20% (covering 80% of screen, leaving 20% background)
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <LeadsDetails leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} />
        </motion.div>
      )}
    </div>
  );
};

export default LeadsStatus;