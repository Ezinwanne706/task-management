"use client";

import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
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

  // --- NEW: History State for Back/Forward Navigation ---
  const [history, setHistory] = useState<ViewType[]>(["profile"]);
  const [historyIndex, setHistoryIndex] = useState(0);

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

  // --- NEW: Handle Tab Changes to track history ---
  const handleViewChange = (newView: ViewType) => {
    if (newView === currentView) return;
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, newView]);
    setHistoryIndex(newHistory.length);
    setCurrentView(newView);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setCurrentView(history[prevIndex]);
    } else {
      onClose(); 
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setCurrentView(history[nextIndex]);
    }
  };

  if (loading) return <div className="p-4 text-center text-sm">Loading...</div>;
  if (error) return <div className="p-4 text-center text-red-500">{error}</div>;
  if (!lead) return <div className="p-4 text-center">Lead not found</div>;

  // --- NEW: Labels for the breadcrumb ---
  const viewLabels: Record<ViewType, string> = {
    details: "Details",
    profile: "Profile Overview",
    team: "Team",
    performance: "Performance",
    workspaces: "Workspaces",
    tasks: "Tasks",
  };

  const NavButton = ({ view, label, mobileLabel }: { view: ViewType; label: string; mobileLabel?: string }) => (
    <button
      // Use handleViewChange instead of setCurrentView directly
      onClick={() => handleViewChange(view)}
      className={`px-3 py-2 transition-colors text-xs md:text-sm font-semibold border-b-2 whitespace-nowrap ${
        currentView === view
          ? "text-blue-600 border-blue-600"
          : "text-gray-500 border-transparent hover:text-blue-600"
      }`}
    >
      <span className="md:hidden">{mobileLabel || label}</span>
      <span className="hidden md:inline">{label}</span>
    </button>
  );

  return (
    <div className="w-full bg-white">
      <div className="pt-2 px-4 md:px-6">
        
        {/* --- REPLACED: Simple X button with full Nav Bar --- */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button onClick={goBack} className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-900 transition-colors">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button 
                onClick={goForward} 
                disabled={historyIndex >= history.length - 1}
                className={`p-1 rounded transition-colors ${
                  historyIndex < history.length - 1 
                  ? "text-gray-400 hover:text-gray-900 hover:bg-gray-100" 
                  : "text-gray-200 cursor-not-allowed"
                }`}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex items-center gap-2 text-sm">
              <span onClick={onClose} className="text-gray-400 cursor-pointer hover:text-gray-600">
                Team Leads
              </span>
              <span className="text-gray-300">/</span>
              <span className={currentView === "profile" ? "text-gray-900 font-medium" : "text-gray-400"}>
                {lead.name}
              </span>
              {currentView !== "profile" && (
                <>
                  <span className="text-gray-300">/</span>
                  <span className="text-gray-900 font-medium">{viewLabels[currentView]}</span>
                </>
              )}
            </nav>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 text-gray-400 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {/* --- END NEW NAV BAR --- */}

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

        <div className="flex items-center justify-between md:justify-start border-b border-gray-200 w-full overflow-hidden">
          <div className="flex items-center gap-x-0.5 sm:gap-x-2"> 
            <NavButton view="profile" label="Profile Overview" mobileLabel="Profile" />
            <NavButton view="tasks" label="Tasks" />
            <NavButton view="workspaces" label="Workspaces" />
            {/* <NavButton view="team" label="Team" /> */}
            <NavButton view="performance" label="Performance" />
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {/* Replaced setCurrentView with handleViewChange in props so child components can also trigger history */}
        {currentView === "profile" && <ProfileOverview lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {/* {currentView === "team" && <TeamMembers lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />} */}
        {currentView === "performance" && <Performance lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {currentView === "workspaces" && <LeadsWorkspace lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {currentView === "tasks" && <Tasks lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
      </div>
    </div>
  );
};

export default LeadsDetails;