'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import WorkspacePage from './WorkspacePage'; 
import { getMembers } from '@/actions/members/getMembers'; 
import { getProjectsAction } from '@/actions/projects/getProject';
import { getUsersAction } from '@/actions/users/getAllUsers'; 

// --- UPDATED INTERFACE TO MATCH PARENT PROPS ---
interface LeadsWorkspaceProps {
  lead: any;
  onClose?: () => void;         // Added to satisfy parent
  setCurrentView?: (view: any) => void; // Added to satisfy parent
}

const LeadsWorkspace: React.FC<LeadsWorkspaceProps> = ({ lead, onClose, setCurrentView }) => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [userNameCache, setUserNameCache] = useState<Record<string, string>>({});

  // 1. Stable references for the dependency array
  const leadId = lead?.id;
  const orgId = lead?.organizationId;

  useEffect(() => {
    async function loadInitialData() {
      if (!leadId) return;
      setIsLoading(true);
      try {
        // Fetch Lead's project memberships, Global Project list, and initial Users
        const [membersRes, projectsRes, usersRes] = await Promise.all([
          getMembers({ userId: leadId.toString(), pageSize: 100 }),
          getProjectsAction(),
          getUsersAction({ pageSize: 100 }) 
        ]);

        // Seed name cache for the member roster chips
        const initialCache: Record<string, string> = {};
        if (usersRes.success) {
          usersRes.data.forEach((u: any) => {
            initialCache[String(u.id)] = `${u.firstName || ''} ${u.lastName || ''}`.trim();
          });
          setUserNameCache(initialCache);
        }

        if (membersRes.success && projectsRes.success) {
          // Find which project IDs are actually assigned to this specific lead
          const assignedIds = new Set(membersRes.data.map((m: any) => String(m.projectId)));
          
          // Filter the full project objects
          const filtered = (projectsRes.data || []).filter((p: any) => 
            assignedIds.has(String(p.id || p.projectId))
          );
          
          setProjects(filtered);
        }
      } catch (err) {
        console.error("Workspace Load Error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadInitialData();
  }, [leadId, orgId]);

  const handleToggle = async (projectId: string) => {
    const isExpanding = !expanded[projectId];
    setExpanded(prev => ({ ...prev, [projectId]: isExpanding }));

    if (isExpanding) {
      try {
        const rosterRes = await getMembers({ projectId, pageSize: 100 });
        if (rosterRes.success) {
          setProjects(prev => prev.map(p => {
            const currentPId = String(p.id || p.projectId);
            if (currentPId === projectId) {
              return {
                ...p,
                members: rosterRes.data.map((m: any) => ({
                  id: m.userId,
                  name: userNameCache[m.userId] || "Team Member" 
                }))
              };
            }
            return p;
          }));
        }
      } catch (err) {
        console.error("Roster Fetch Error:", err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-blue-600" size={32} />
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
          Syncing Workspaces...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      {projects.length > 0 ? (
        projects.map((project) => (
          <WorkspacePage
            key={project.id || project.projectId}
            project={project}
            leadId={leadId}
            expanded={!!expanded[project.id || project.projectId]}
            onToggle={() => handleToggle(String(project.id || project.projectId))}
          />
        ))
      ) : (
        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center flex flex-col items-center gap-3">
          <AlertCircle className="text-gray-400" size={40} />
          <p className="text-gray-500 font-medium italic">No workspaces found for this lead.</p>
        </div>
      )}
    </div>
  );
};

export default LeadsWorkspace;