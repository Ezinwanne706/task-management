"use client";

import React, { useState } from "react";
import { ListFilter, Plus, MoreVertical, Flag, ClipboardList} from "lucide-react";
import Link from 'next/link';
import ChangeRequestUpdateModal from "./updateForm"; 
import ChangeRequestDetailsModal from "./changeRequestDetails"; 

interface ChangeRequestItem {
  id: string;
  projectName: string;
  requestedBy: {
    name: string;
    avatar: string;
    isCurrentUser: boolean;
  };
  changeStatus: "High" | "Mid" | "Low";
  approvalStatus: "Pending" | "Approved" | "Declined";
  dateCreated: string;
  typeOfChange?: string;
  presentSituation?: string;
  justification?: string;
  informationAsset?: string;
  newChangesRequired?: string;
  benefitsOfChange?: string;
  potentialRisk?: string;
  impact?: string;
  likelihoodOfRisk?: string;
  impactValue?: string;
  riskValue?: string;
  mitigationNotes?: string;
  changeCategory?: string;
  riskBenefitsNotes?: string;
  selectedLevelIds?: string[];
}

const INITIAL_REQUESTS: ChangeRequestItem[] = [
  {
    id: "CR-001",
    projectName: "Protrack",
    requestedBy: { name: "Chinedu...", avatar: "CO", isCurrentUser: true },
    changeStatus: "High",
    approvalStatus: "Pending",
    dateCreated: "10/08/2024",
    typeOfChange: "Database Schema Migration & API Optimization",
    presentSituation: "The current project tracking architecture uses a monolithic row database sync that causes heavy latency overhead (~4.2s response time) under high multi-tenant loads.",
    justification: "Migrating to a decoupled Redis caching layer alongside sub-table partitions will drop database fetch queries down to sub-millisecond ranges and improve application responsiveness.",
    informationAsset: "Production Database / user_sessions & project_activities clusters",
    newChangesRequired: "Implement PostgreSQL table indexing on high-frequency reference columns, build secondary query adapters, and roll out cache invalidation workers.",
    benefitsOfChange: "Reduces core API query latency by roughly 75%, stabilizes UI dashboard states, and eliminates pipeline execution drops during peak enterprise usage.",
    potentialRisk: "Temporary write-locks on active task assignments during production cluster migration cutover windows.",
    impact: "Users might face periodic 503 error rates or failed saves when updating milestones concurrently for up to 8 minutes.",
    likelihoodOfRisk: "MEDIUM",
    impactValue: "HIGH",
    riskValue: "HIGH",
    mitigationNotes: "Isolate active sessions prior to migration execution, route traffic through read-only fallback replication points, and schedule script execution at 2:00 AM WAT.",
    changeCategory: "HIGH",
    riskBenefitsNotes: "While structural migration risks exist, the performance improvements directly shield infrastructure stability from multi-tenant pipeline failures.",
    selectedLevelIds: ["lvl-4", "lvl-1"],
  },
  {
    id: "CR-002",
    projectName: "IOMC Reno",
    requestedBy: { name: "Bukola...", avatar: "BA", isCurrentUser: false },
    changeStatus: "Mid",
    approvalStatus: "Pending",
    dateCreated: "10/08/2024",
  },
  {
    id: "CR-003",
    projectName: "HeirsOne",
    requestedBy: { name: "Odulu A...", avatar: "OA", isCurrentUser: false },
    changeStatus: "Mid",
    approvalStatus: "Approved",
    dateCreated: "10/08/2024",
  },
  {
    id: "CR-004",
    projectName: "System Dev.",
    requestedBy: { name: "Chinedu...", avatar: "CO", isCurrentUser: true },
    changeStatus: "Low",
    approvalStatus: "Approved",
    dateCreated: "10/08/2024",
  },
  {
    id: "CR-005",
    projectName: "Protrack",
    requestedBy: { name: "Chinedu...", avatar: "CO", isCurrentUser: true },
    changeStatus: "High",
    approvalStatus: "Pending",
    dateCreated: "10/08/2024",
    typeOfChange: "Fintech UI Gateway Redesign Integration",
    presentSituation: "Payment routing selectors lack transparent status indicators, causing occasional duplicate checkout actions.",
    justification: "Inject modern modular layout flags to handle synchronous verification layers safely.",
    informationAsset: "Web Frontend Client Bundle / Billing Module Wrapper",
    newChangesRequired: "Inject full loading component overlays and disable checkout click tracking hooks on component mounted states.",
    benefitsOfChange: "Completely drops user-induced dual invoice generations down to zero percent instances.",
    potentialRisk: "Component CSS layout misalignment across older Safari versions.",
    impact: "Slight rendering layout shift on legacy viewport ratios.",
    likelihoodOfRisk: "LOW",
    impactValue: "MEDIUM",
    riskValue: "LOW",
    mitigationNotes: "Enforce standard responsive Tailwind flex rules and test compatibility matrices inside staging sandboxes first.",
    changeCategory: "LOW",
    riskBenefitsNotes: "The functional enhancements cleanly outweigh minor style variants on edge browsers.",
    selectedLevelIds: ["lvl-2"],
  },
];

export default function ChangeRequestTable() {
  const [activeTab, setActiveTab] = useState<"all" | "my">("all");
  const [requests] = useState<ChangeRequestItem[]>(INITIAL_REQUESTS);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  
  // Modals Visibility Controls
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);

  const displayedRequests = requests.filter((req) => {
    if (activeTab === "my") return req.requestedBy.isCurrentUser;
    return true;
  });

  const handleOpenDetails = (row: ChangeRequestItem) => {
    setSelectedRequest(row);
    setIsDetailsModalOpen(true);
    setActiveActionId(null); 
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6 bg-white rounded-2xl relative">
      
      {/* Top Heading Block Bar with Unified Action Level controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gray-50 text-black border border-gray-100 rounded-xl">
            <ClipboardList size={20} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">Change Request</h1>
        </div>
        
        {/* Action Level Group: Filter button sitting alongside action buttons */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <ListFilter size={14} className="text-gray-500" /> Filter
            <svg className="w-3 h-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <button 
            type="button"
            onClick={() => setIsUpdateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <Plus size={14} /> Update Request
          </button>
<Link href = '/dashboard/changeRequest/requestForm'>
          <button 
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-black hover:bg-gray-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
          >
            <Plus size={14} /> Create Request
          </button></Link>
        </div>
      </div> 

      {/* Tabs Filter Segment */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-1">
        <div className="flex gap-6 text-sm font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`pb-3 relative transition-colors ${
              activeTab === "all" ? "text-black" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            All Requests
            {activeTab === "all" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black rounded-full" />}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("my")}
            className={`pb-3 relative transition-colors ${
              activeTab === "my" ? "text-black" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            My Requests
            {activeTab === "my" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black rounded-full" />}
          </button>
        </div>
      </div>

      {/* Structured Layout Table */}
      <div className="w-full overflow-x-auto select-none">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="text-xs font-semibold text-gray-400 border-b border-gray-100">
              <th className="py-4 px-4 font-bold w-[25%] uppercase tracking-wider text-[11px]">Project Name</th>
              <th className="py-4 px-4 font-bold w-[18%] uppercase tracking-wider text-[11px]">Request By</th>
              <th className="py-4 px-4 font-bold w-[15%] uppercase tracking-wider text-[11px]">Change Status</th>
              <th className="py-4 px-4 font-bold w-[15%] uppercase tracking-wider text-[11px]">Approval Status</th>
              <th className="py-4 px-4 font-bold w-[15%] uppercase tracking-wider text-[11px]">Date Created</th>
              <th className="py-4 px-4 text-center w-[12%] uppercase tracking-wider text-[11px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs text-gray-800">
            {displayedRequests.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50/30 transition-colors">
                
                <td className="py-3.5 px-4 font-bold text-gray-900 max-w-[220px] truncate">
                  {row.projectName}
                </td>
                
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center font-bold text-[9px] text-gray-600 shrink-0">
                      {row.requestedBy.avatar}
                    </div>
                    <span className="font-semibold text-gray-700">{row.requestedBy.name}</span>
                  </div>
                </td>
                
                <td className="py-3.5 px-4">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                    row.changeStatus === "High"
                      ? "bg-red-50 text-red-600 border-red-100"
                      : row.changeStatus === "Mid"
                      ? "bg-amber-50 text-amber-600 border-amber-100"
                      : "bg-green-50 text-green-600 border-green-100"
                  }`}>
                    <Flag size={11} fill="currentColor" /> {row.changeStatus}
                  </span>
                </td>
                
                <td className="py-3.5 px-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold border text-center min-w-[76px] ${
                    row.approvalStatus === "Approved"
                      ? "bg-green-50/60 text-green-600 border-green-200"
                      : row.approvalStatus === "Declined"
                      ? "bg-red-50/60 text-red-500 border-red-200"
                      : "bg-amber-50/60 text-amber-500 border-amber-200"
                  }`}>
                    {row.approvalStatus}
                  </span>
                </td>
                
                <td className="py-3.5 px-4 font-semibold text-gray-600 tracking-tight">
                  {row.dateCreated}
                </td>
                
                <td className="py-3.5 px-4 relative text-center">
                  <button
                    type="button"
                    onClick={() => setActiveActionId(activeActionId === row.id ? null : row.id)}
                    className="p-1.5 text-gray-400 hover:text-white border border-transparent rounded-lg bg-transparent hover:bg-black transition-colors inline-flex items-center justify-center"
                  >
                    <MoreVertical size={14} />
                  </button>

                  {activeActionId === row.id && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setActiveActionId(null)} />
                      <div className="absolute right-4 mt-1 w-32 bg-white border border-gray-100 rounded-lg shadow-md py-1 z-20 animate-in fade-in zoom-in-95 duration-100 text-left">
                        <button 
                          type="button" 
                          onClick={() => handleOpenDetails(row)} 
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold"
                        >
                          View details
                        </button>
                        <button 
                          type="button" 
                          onClick={() => { setIsUpdateModalOpen(true); setActiveActionId(null); }} 
                          className="w-full px-3 py-1.5 hover:bg-gray-50 text-gray-700 text-left font-semibold"
                        >
                          Update status
                        </button>
                      </div>
                    </>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Embedded Dialog Modules */}
      <ChangeRequestUpdateModal isOpen={isUpdateModalOpen} onClose={() => setIsUpdateModalOpen(false)} />

      <ChangeRequestDetailsModal 
        isOpen={isDetailsModalOpen} 
        onClose={() => { setIsDetailsModalOpen(false); setSelectedRequest(null); }} 
        requestData={selectedRequest}
      />

    </div>
  );
}