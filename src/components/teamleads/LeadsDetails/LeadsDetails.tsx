"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import ProfileOverview from "./ProfileOverview";
import TeamMembers from "./LeadsWorkspace/TeamMembers";
import Performance from "./Performance";
import LeadsWorkspace from "./LeadsWorkspace/LeadsWorkspace";
import Tasks from "./Tasks";
import { Lead, mockLeads } from "../MockData";

type ViewType =
  | "details"
  | "profile"
  | "team"
  | "performance"
  | "workspaces"
  | "tasks";

interface LeadsDetailsProps {
  leadId: number;
  onClose: () => void;
}

const USE_API = false;

const LeadsDetails: React.FC<LeadsDetailsProps> = ({ leadId, onClose }) => {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>("profile");

  useEffect(() => {
    if (!leadId) {
      setLoading(false);
      return;
    }
    if (USE_API) {
      const fetchLead = async () => {
        try {
          const response = await fetch(`/api/leads/${leadId}`);
          if (!response.ok) throw new Error("Failed to fetch lead details");
          const data: Lead = await response.json();
          setLead(data);
        } catch (err) {
          setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
          setLoading(false);
        }
      };
      fetchLead();
    } else {
      const foundLead = mockLeads.find((l) => l.id === leadId);
      setLead(foundLead || null);
      setLoading(false);
    }
  }, [leadId]);

  if (loading) return <div className="p-4 text-center text-sm">Loading...</div>;
  if (error) return <div className="p-4 text-center text-red-500">{error}</div>;
  if (!lead) return <div className="p-4 text-center">Lead not found</div>;

  const NavButton = ({ view, label, mobileLabel }: { view: ViewType; label: string; mobileLabel?: string }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`px-3 py-2 transition-colors text-xs md:text-sm font-semibold border-b-2 whitespace-nowrap ${
        currentView === view
          ? "text-blue-600 border-blue-600"
          : "text-gray-500 border-transparent hover:text-blue-600"
      }`}
    >
      {/* Shows mobileLabel on small screens, full label on md+ */}
      <span className="md:hidden">{mobileLabel || label}</span>
      <span className="hidden md:inline">{label}</span>
    </button>
  );

  return (
    <div className="w-full bg-white">
      {/* Header Section */}
      <div className="pt-2 px-4 md:px-6">
        {/* Close Button Row */}
        <div className="flex justify-end">
          <button 
            onClick={onClose} 
            className="p-1 text-gray-400 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Centralized Information Container */}
        <div className="flex flex-col items-center text-center md:flex-row md:items-start md:text-left gap-4 mb-4">
          <img
            src={lead.image}
            alt={lead.name}
            className="w-20 h-20 md:w-16 md:h-16 rounded-full object-cover border-2 border-gray-100 shadow-sm"
          />
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-xl md:text-xl font-bold text-gray-900 leading-tight">
              {lead.name}
            </h3>
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-2 text-gray-500 text-xs md:text-sm mt-1">
              <span>{lead.role}</span>
              <span className="text-gray-300">•</span>
              <span>{lead.department}</span>
              <span className="text-gray-300">•</span>
              <div className="flex items-center">
                <img src="/Group 598.svg" alt="pts" className="w-3 h-3 mr-1" />
                <span className="font-bold text-gray-500">{lead.points} points</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation - Centralized on mobile */}
        <div className="flex flex-wrap justify-center md:justify-start gap-x-1 border-b border-gray-200">
          <NavButton view="profile" label="Profile Overview" mobileLabel="Profile" />
          <NavButton view="tasks" label="Tasks" />
          <NavButton view="workspaces" label="Workspaces" />
          <NavButton view="team" label="Team" />
          <NavButton view="performance" label="Performance" />
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 md:p-6">
        {currentView === "profile" && <ProfileOverview lead={lead} onClose={() => {}} setCurrentView={setCurrentView} />}
        {currentView === "team" && <TeamMembers lead={lead} onClose={() => {}} setCurrentView={setCurrentView} />}
        {currentView === "performance" && <Performance lead={lead} onClose={() => {}} setCurrentView={setCurrentView} />}
        {currentView === "workspaces" && <LeadsWorkspace lead={lead} onClose={() => {}} setCurrentView={setCurrentView} />}
        {currentView === "tasks" && <Tasks lead={lead} onClose={() => {}} setCurrentView={setCurrentView} />}
      </div>
    </div>
  );
};

export default LeadsDetails;