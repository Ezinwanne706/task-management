"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import ProfileOverview from "./ProfileOverview";
import Performance from "./Performance";
import LeadsWorkspace from "./LeadsWorkspace/LeadsWorkspace";
import Tasks from "./Tasks";
import toast from "react-hot-toast";
import { getOneUserAction } from "@/actions/users/getOneUser"; 
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { getTasksAction } from "@/actions/tasks/getAllTask";

// Keep these as they are to avoid type mismatch errors
type ViewType = "details" | "profile" | "tasks"|  "workspaces" | "team"  |"performance" ;
type SetCurrentView = React.Dispatch<React.SetStateAction<ViewType>>;

interface LeadsDetailsProps {
  leadId: string; 
  onClose: () => void;
  roles: any[]; 
  setCurrentView?: (view: string) => void;
}

const LeadsDetails: React.FC<LeadsDetailsProps> = ({ leadId, onClose, roles }) => {
  const [lead, setLead] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<ViewType>("profile");
  const [history, setHistory] = useState<ViewType[]>(["profile"]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const fetchUserDetails = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    setError(null);

    try {
      // Parallel fetch for User, Departments, and Tasks
      const [userRes, deptRes, tasksRes] = await Promise.all([
        getOneUserAction(leadId),
        getDepartmentsAction({ pageSize: 100 }),
        getTasksAction({ assigneeId: leadId, pageSize: 100 }) 
      ]);

      if (userRes.success && userRes.data) {
        const userData = userRes.data;
        
        // 1. Role Lookup
        const roleData = roles.find((r) => r.id === userData.roleId);
        const roleName = roleData ? roleData.name : "Staff Member";

        // 2. Department Name Lookup
        const departments = deptRes.success ? deptRes.data : [];
        const deptData = departments.find((d: any) => 
            String(d.id) === String(userData.departmentId) || 
            String(d.departmentId) === String(userData.departmentId)
        );
        const departmentName = deptData ? (deptData.name || deptData.departmentName) : "General";

        // 3. Points Calculation (2 points per completed task)
        const tasks = tasksRes.success ? tasksRes.data : [];
        const completedCount = tasks.filter((t: any) => 
            ["DONE", "COMPLETED"].includes(t.taskStatus?.toUpperCase())
        ).length;

        setLead({
          ...userData,
          name: `${userData.firstName || ''} ${userData.lastName || ''}`,
          role: roleName, 
          department: departmentName, 
          points: completedCount * 2, 
          image: userData.profileImage || `https://ui-avatars.com/api/?name=${userData.firstName}+${userData.lastName}&background=random`
        });
      } else {
        setError(userRes.message || "User profile not found");
        toast.error(userRes.message || "Failed to load profile");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [leadId, roles]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleViewChange: SetCurrentView = (value) => {
    const nextView = typeof value === 'function' 
      ? (value as (prevState: ViewType) => ViewType)(currentView) 
      : value;
    if (nextView === currentView) return;
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, nextView]);
    setHistoryIndex(newHistory.length);
    setCurrentView(nextView);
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

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center p-10 gap-3">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">Loading Profile...</p>
    </div>
  );
  
  if (error) return (
    <div className="p-10 text-center">
      <p className="text-red-500 font-bold mb-4">{error}</p>
      <button onClick={onClose} className="text-blue-600 underline text-sm">Close Panel</button>
    </div>
  );

  // Labels for the Breadcrumbs/UI
  const viewLabels: Record<ViewType, string> = {
    details: "Details",
    profile: "Profile Overview",
    team: "Team",
    performance: "Performance",
    workspaces: "Workspaces",
    tasks: "Tasks",
  };

  // ORDERED TABS: Defined manually to control the arrangement on the bar
  const orderedTabs: { key: ViewType; label: string }[] = [
    { key: "profile", label: "Profile Overview" },
    { key: "tasks", label: "Tasks" },
    { key: "workspaces", label: "Workspaces" },
    { key: "performance", label: "Performance" },
  ];

  return (
    <div className="w-full bg-white h-full overflow-y-auto">
      <div className="pt-2 px-4 md:px-6">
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
              <span onClick={onClose} className="text-gray-400 cursor-pointer hover:text-gray-600">Team Leads</span>
              <span className="text-gray-300">/</span>
              <span className={currentView === "profile" ? "text-gray-900 font-medium" : "text-gray-400 capitalize"}>{lead?.name}</span>
              {currentView !== "profile" && (
                <>
                  <span className="text-gray-300">/</span>
                  <span className="text-gray-900 font-medium whitespace-nowrap">{viewLabels[currentView]}</span>
                </>
              )}
            </nav>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-100 rounded-full transition-colors"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex flex-col items-center text-center md:flex-row md:items-start md:text-left gap-4 mb-4">
          <div className="w-20 h-20 md:w-16 md:h-16 rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-blue-600 font-bold text-2xl uppercase">
            {lead?.firstName?.[0]}{lead?.lastName?.[0]}
          </div>
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-xl md:text-xl font-bold text-gray-900 leading-tight capitalize">{lead?.name}</h3>
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-x-2 text-gray-500 text-xs md:text-sm mt-1">
              <span className="uppercase text-gray-500">{lead?.role?.replace(/_/g, ' ')}</span>
              <span className="text-gray-300">•</span>
              <span className="uppercase">{lead?.department}</span>
              <span className="text-gray-300">•</span>
              <div className="flex items-center">
                <img src="/Group 598.svg" alt="pts" className="w-3 h-3 mr-1" />
                <span className="font-bold text-gray-700">{lead?.points} points</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-start border-b border-gray-200 w-full overflow-hidden">
          <div className="flex items-center gap-x-0.5 sm:gap-x-2"> 
            {/* Using the orderedTabs array to ensure correct arrangement on the bar */}
            {orderedTabs.map((tab) => (
                <button
                    key={tab.key}
                    onClick={() => handleViewChange(tab.key)}
                    className={`px-3 py-2 transition-colors text-xs md:text-sm font-semibold border-b-2 whitespace-nowrap ${
                        currentView === tab.key ? "text-blue-600 border-blue-600" : "text-gray-500 border-transparent hover:text-blue-600"
                    }`}
                >{tab.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {currentView === "profile" && <ProfileOverview lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {currentView === "tasks" && (<Tasks assigneeID={lead?.id} userName={lead?.name} onClose={() => {}} setCurrentView={handleViewChange} />)}
        {currentView === "workspaces" && <LeadsWorkspace lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
        {currentView === "performance" && <Performance lead={lead} onClose={() => {}} setCurrentView={handleViewChange} />}
      </div>
    </div>
  );
};

export default LeadsDetails;