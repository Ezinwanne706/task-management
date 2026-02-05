"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import ProfileOverview from "./ProfileOverview";
import TeamMembers from "./TeamMembers";
import Performance from "./Performance";
import LeadsWorkspace from "./LeadsWorkspace/LeadsWorkspace";
import Tasks from "./Tasks";
import { Lead, mockLeads } from "../MockData";
// name

type ViewType =
  | "details"
  | "profile"
  | "team"
  | "performance"
  | "workspaces"
  | "tasks";
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface LeadsDetailsProps {
  leadId: number;
  onClose: () => void;
}

const USE_API = false;

const LeadsDetails: React.FC<LeadsDetailsProps> = ({ leadId, onClose }) => {
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<
    "details" | "profile" | "team" | "performance" | "workspaces" | "tasks"
  >("profile"); // Added 'tasks'

  useEffect(() => {
    console.log("LeadsDetails useEffect triggered with leadId:", leadId);
    if (!leadId) {
      console.log("No leadId provided");
      setLoading(false);
      return;
    }
    if (USE_API) {
      console.log("Using API mode");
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
      console.log("Using mock data mode");
      console.log("mockLeads length:", mockLeads.length);
      const foundLead = mockLeads.find((l) => l.id === leadId);
      console.log("Found lead:", foundLead);
      setLead(foundLead || null);
      setLoading(false);
    }
  }, [leadId]);

  if (loading) {
    console.log("Still loading...");
    return <div>Loading lead details...</div>;
  }
  if (error) return <div>Error: {error}</div>;
  if (!lead) {
    console.log("No lead found for id:", leadId);
    return <div>Lead not found</div>;
  }

  return (
    <div className="w-full">
      <button
        onClick={onClose}
        className="mb-4 ml-auto flex px-4 py-2 text-grey-400 items-center"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="mb-6 border-b border-gray-300 p-4">
        <div className="mb-4 flex items-start gap-4">
          <img
            src={lead.image}
            alt={`${lead.name} avatar`}
            className="w-16 h-16 rounded-full object-cover flex-shrink-0"
          />

          <div className="flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              {lead.name}
            </h3>
            <div className="flex items-center gap-4 text-gray-600 text-sm">
              <span>{lead.role}</span>
              <span>
                • {lead.department} •{" "}
                <img
                  src="/Group 598.svg"
                  alt="points icon"
                  className="inline w-4 h-4 mr-1"
                />
                <span className="font-bold">{lead.points}</span> points
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCurrentView("profile")}
            className={`px-4 py-2 border-0 ${currentView === "profile" ? "text-blue-600 underline decoration-blue-600 underline-offset-8 decoration-2" : "text-gray-500"} hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
          >
            Profile Overview
          </button>
          <button
            onClick={() => setCurrentView("tasks")}
            className={`px-4 py-2 border-0 ${currentView === "tasks" ? "text-blue-600 underline decoration-blue-600 underline-offset-8 decoration-2" : "text-gray-500"} hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
          >
            Tasks
          </button>
          <button
            onClick={() => setCurrentView("workspaces")}
            className={`px-4 py-2 border-0 ${currentView === "workspaces" ? "text-blue-600 underline decoration-blue-600 underline-offset-8 decoration-2" : "text-gray-500"} hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
          >
            Workspaces
          </button>
          <button
            onClick={() => setCurrentView("team")}
            className={`px-4 py-2 border-0 ${currentView === "team" ? "text-blue-600 underline decoration-blue-600 underline-offset-8 decoration-2" : "text-gray-500"} hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
          >
            Team
          </button>
          <button
            onClick={() => setCurrentView("performance")}
            className={`px-4 py-2 border-0 ${currentView === "performance" ? "text-blue-600 underline decoration-blue-600 underline-offset-8 decoration-2" : "text-gray-500"} hover:text-blue-600 hover:underline hover:decoration-blue-600 hover:underline-offset-8 hover:decoration-2`}
          >
            Performance
          </button>
        </div>
      </div>

      {currentView === "profile" && (
        <ProfileOverview
          lead={lead}
          onClose={() => setCurrentView("details")}
          setCurrentView={setCurrentView}
        />
      )}
      {currentView === "team" && (
        <TeamMembers
          lead={lead}
          onClose={() => setCurrentView("details")}
          setCurrentView={setCurrentView}
        />
      )}
      {currentView === "performance" && (
        <Performance
          lead={lead}
          onClose={() => setCurrentView("details")}
          setCurrentView={setCurrentView}
        />
      )}
      {currentView === "workspaces" && (
        <LeadsWorkspace
          lead={lead}
          onClose={() => setCurrentView("details")}
          setCurrentView={setCurrentView}
        />
      )}
      {currentView === "tasks" && ( // New view
        <Tasks
          lead={lead}
          onClose={() => setCurrentView("details")}
          setCurrentView={setCurrentView}
        />
      )}
    </div>
  );
};

export default LeadsDetails;
