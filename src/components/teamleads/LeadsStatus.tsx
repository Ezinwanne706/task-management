'use client';

import React, { useState, useEffect } from 'react';
import { Search, X, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import LeadsDetails from './LeadsDetails/LeadsDetails';
import { Lead, mockLeads } from './MockData';  

const USE_API = false;

const LeadsStatus: React.FC = () => {
  const [leadsnames, setLeadsnames] = useState<Lead[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
  const [filter, setFilter] = useState<string>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [timeFilter, setTimeFilter] = useState<string>('This Week'); 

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
      lead.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.department.toLowerCase().includes(searchTerm.toLowerCase());  
    const matchesFilter = filter === 'All' || lead.department === filter;  
    return matchesSearch && matchesFilter;
  });

  const numLeads = leadsnames.length;
  const totalMembers = leadsnames.reduce((sum, lead) => sum + lead.members, 0);
  const avgCompletion = leadsnames.length > 0 
    ? (leadsnames.reduce((sum, lead) => sum + parseInt(lead.completionRate), 0) / leadsnames.length).toFixed(1) 
    : '0';
  const avgNum = parseFloat(avgCompletion);
  let status = '';
  let color = '';
  if (avgNum >= 70) {
    status = 'Above Target';
    color = 'text-green-600';
  } else if (avgNum >= 50) {
    status = 'Average';
    color = 'text-yellow-600';
  } else {
    status = 'Below Target';
    color = 'text-red-600';
  }

  if (loading) return <div className="p-4">Loading leads...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="bg-gray-50 p-4 md:p-6 rounded-xl relative min-h-screen">
      {/* Summary Div - Now includes the Overview header */}
      <div id='teamleads-overview' className="mb-8 bg-white border border-gray-200 rounded-lg shadow-sm p-4">
        {/* Overview Header with dropdown in top right */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl md:text-2xl font-bold text-black">Overview</h2>
          <div className="relative">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-2 pr-8 text-gray-700 cursor-pointer"
            >
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>
            <Calendar className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none text-gray-500" />
          </div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-blue-500 rounded-lg p-4 bg-blue-50 hover:bg-blue-100 transition-colors hover:scale-105">
            <div className="flex items-center gap-2 mb-2"> 
              <img 
                src="/Calendar Mark-2.svg" 
                className="w-5 h-5" 
                alt="team leads icon" 
              />
              <h3 className="text-lg font-light text-gray-800 leading-none">
                Team Leads
              </h3>
            </div>
            <p className="text-black font-bold text-2xl">{numLeads}</p>
            {/* <p className="text-gray-600">Managing {totalMembers} team members</p> */}
          </div>
          <div className="border border-green-500 rounded-lg p-4 bg-green-50  hover:bg-green-100 transition-colors hover:scale-105">
              <div className='flex items-center gap-2 mb-2'>
           <img src="/Calendar Mark-3.svg" 
           className="w-5 h-5 md:w-5 md:h-5 mr-1" 
           alt="team leads" 
           />
            <h3 className="text-lg font-light text-gray-800 leading-none">Average Completion Rate</h3>
            </div>
            <p className="text-black font-bold text-2xl">{avgCompletion}%</p>
            <p className={`font-medium ${color}`}>{status}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4">

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-4 space-y-4 lg:space-y-0">
          <h2 className="text-xl md:text-2xl font-bold text-black">Team Leads</h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2 w-full lg:w-auto">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search name, department, role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-3 pl-10 pr-10 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative text-black">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 whitespace-nowrap w-full sm:w-auto justify-center text-black"
              >
                All Departments ▼
              </button>
              {isFilterOpen && (
                <div className="absolute top-full left-0 mt-1 w-full sm:w-56 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                  <button className="block w-full px-4 py-2 text-left hover:bg-gray-100" onClick={() => { setFilter('All'); setIsFilterOpen(false); }}>All Departments</button>
                  <button className="block w-full px-4 py-2 text-left hover:bg-gray-100" onClick={() => { setFilter('Development'); setIsFilterOpen(false); }}>Development</button>
                  <button className="block w-full px-4 py-2 text-left hover:bg-gray-100" onClick={() => { setFilter('Design'); setIsFilterOpen(false); }}>Design</button>
                  <button className="block w-full px-4 py-2 text-left hover:bg-gray-100" onClick={() => { setFilter('Marketing'); setIsFilterOpen(false); }}>Marketing</button>
                  <button className="block w-full px-4 py-2 text-left hover:bg-gray-100" onClick={() => { setFilter('Operations'); setIsFilterOpen(false); }}>Operations</button>
                  <button className="block w-full px-4 py-2 text-left hover:bg-gray-100" onClick={() => { setFilter('Human Resources'); setIsFilterOpen(false); }}>Human Resources</button> 
                </div>
              )}
            </div>
          </div>
        </div>
        <div id='profile'className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredLeads.map((lead) => (
            <div key={lead.id} className="border border-gray-300 rounded-lg p-4 bg-white shadow-sm relative">  
              <span className="absolute border top-2 right-2 text-xs text-gray-500 px-2 py-1 rounded font-medium  border-gray-300">
                {lead.department}
              </span>
              <div className="flex items-start gap-3 mb-2">
                <img 
                  src={lead.image} 
                  alt={`${lead.name} avatar`} 
                  className="w-12 h-12 rounded-full object-cover shrink-0" 
                />
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{lead.name}</h3>
                  <p className="text-gray-600">{lead.role}</p>
                </div>
              </div>
              
              <div id='teamleads-overview' className="flex flex-wrap items-center gap-2 text-gray-600 mb-2 text-sm">
                {/* <span className="inline-flex items-center shrink-0">
                  <img src="/Calendar Mark.svg" className="w-4 h-4 md:w-5 md:h-5 mr-1" alt="Calendar" />
                  {lead.members} team members
                </span> */}
                <span className="border-l border-gray-400 h-4 hidden sm:block"></span>
                <span className="inline-flex items-center shrink-0">
                  <img src="/Calendar Mark.svg" className="w-4 h-4 md:w-5 md:h-5 mr-1" alt="Active" />
                  {lead.activeProjects} active projects
                </span>
                <span className="border-l border-gray-400 h-4 hidden sm:block"></span>
                <span className={`inline-flex items-center shrink-0 ${lead.projectsOverdue >= 1 ? 'text-red-600' : ''}`}>
                  {lead.projectsOverdue >= 1 ? (
                    <>
                      <img src="/Danger-Triangle.svg" className="w-4 h-4 md:w-5 md:h-5 mr-1" alt="Danger" />
                      <span className="text-red-600 mr-1"></span>
                      {lead.projectsOverdue} overdue !
                    </>
                  ) : (
                    <>
                    <img src="/Alarm.svg" className="w-4 h-4 md:w-5 md:h-5 mr-1" alt="Danger" />
                      {lead.projectsOverdue} overdue
                    </>
                  )}
                </span>
              </div>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <img src="/Bolt.svg" className="w-4 h-4 md:w-5 md:h-5" alt="Completion" />
                    <p className="text-gray-600 text-sm">Completion Rate</p>
                  </div>
                  <span
                    className={`text-sm font-medium ${
                      parseInt(lead.completionRate) < 50 ? 'text-red-600' : parseInt(lead.completionRate) >= 70 ? 'text-green-600' : 'text-yellow-600'
                    }`}
                  >
                    {lead.completionRate}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 relative">
                  {(() => {
                    const rate = parseInt(lead.completionRate);
                    return (
                      <div
                        className={`${rate < 50 ? 'bg-red-600' : 'bg-blue-600'} h-4 rounded-full`}
                        style={{
                          width: `${rate}%`,
                          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.3) 5px, rgba(255,255,255,0.3) 10px)'
                        }}
                      ></div>
                    );
                  })()}
                </div>
              </div>
              <div id='teamleads-details'>
              <button
                onClick={() => setSelectedLeadId(lead.id)}
                className="w-full sm:w-auto px-4 py-2 text-blue-500 rounded-lg font-semibold text-md focus:outline-none focus:ring-2 inline-flex items-center shrink-0"
              >
                View More
                <img src="/oui_arrow-right.svg" className="w-4 h-4 md:w-5 md:h-5 mr-1" alt="ViewMore" />
              </button></div>
            </div>
          ))}
        </div>
      </div>
      {selectedLeadId && (
        <div className="fixed inset-0 backdrop-blur-sm z-40" onClick={() => setSelectedLeadId(null)} />
      )}


      {selectedLeadId && (
        <motion.div
          className="fixed top-0 right-0 w-full md:w-3/4 lg:w-2/3 h-screen bg-white p-4 md:p-6 rounded-xl text-black shadow-lg z-50 overflow-y-auto"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <LeadsDetails leadId={selectedLeadId} onClose={() => setSelectedLeadId(null)} />
        </motion.div>
      )}
    </div>
  );
};

export default LeadsStatus;