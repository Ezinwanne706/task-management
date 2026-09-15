"use client";

import React, {
  useEffect,
  useState,
  createContext,
  useContext,
  useCallback,
} from "react";
import { Plus, Loader2 } from "lucide-react";

import OverviewSection from "./OverviewSection";
import TeamLeadsOverview from "./TeamLeadsOverview";
import TeamActivityFeed from "./TeamActivityFeed";
import CreateOrganizationModal from "./Organization";

import { useUser } from "@/context/UserContext";
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getProjectsAction } from "@/actions/projects/getProject";
import { getMembers } from "@/actions/members/getMembers";
import { getRolesAction } from "@/actions/roles/getAllRoles";
import { getChangeRequests } from "@/actions/change-request/getChangeRequests";
import { getApprovals } from "@/actions/approvalController/getApprovalIds";

interface DashboardDataState {
  users: User[];
  tasks: any[];
  departments: any[];
  projects: any[];
  projectMembers: any[];
  roles: any[];
  changeRequests: any[];
  approvals: any[];
  approvalTotals: {
    all: number;
    pending: number;
    approved: number;
    declined: number;
  };
}

interface DashboardContextType extends DashboardDataState {
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const DashboardDataContext = createContext<DashboardContextType | null>(null);

export const useDashboardData = () => {
  const context = useContext(DashboardDataContext);
  if (!context)
    throw new Error("useDashboardData must be used within Dashboard");
  return context;
};

function DashboardHeader() {
  return (
    <div className="text-left">
      <h1 className="font-dm-sans font-semibold text-2xl md:text-[28px] xl:text-[32px] 2xl:text-[36px] leading-tight tracking-[-0.02em] text-[#101828]">
        Executive Dashboard
      </h1>
      <p className="font-dm-sans font-medium text-sm md:text-base xl:text-lg text-[#667085] mt-1">
        Organization-wide overview and team performance metrics
      </p>
    </div>
  );
}

function countByStatus(items: any[]) {
  let pending = 0;
  let approved = 0;
  let declined = 0;

  for (const item of items) {
    const s = String(item.approvalStatus || item.status || "")
      .toUpperCase()
      .trim();
    if (s === "APPROVED") approved += 1;
    else if (s === "DECLINED" || s === "REJECTED") declined += 1;
    else pending += 1; // PENDING, DRAFT, empty, etc.
  }

  return { pending, approved, declined };
}

export default function Dashboard() {
  const { realUser } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);

  const [dashboardData, setDashboardData] = useState<DashboardDataState>({
    users: [],
    tasks: [],
    departments: [],
    projects: [],
    projectMembers: [],
    roles: [],
    changeRequests: [],
    approvals: [],
    approvalTotals: { all: 0, pending: 0, approved: 0, declined: 0 },
  });

  const fetchAllDashboardData = useCallback(async () => {
    const orgId = realUser?.organizationId;
    if (!orgId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [
        deptRes,
        userRes,
        taskRes,
        projectRes,
        memberRes,
        roleRes,
        changeReqRes,
        approvalsRes,
      ] = await Promise.all([
        getDepartmentsAction({ organizationId: orgId, pageSize: 100 }),
        getUsersAction({ organizationId: orgId, pageSize: 100 }),
        getTasksAction({ organizationId: orgId, pageSize: 100 }),
        getProjectsAction({ organizationId: orgId, pageSize: 100 }),
        getMembers({ organizationId: orgId, pageSize: 100 }),
        getRolesAction({ organizationId: orgId, pageSize: 100 }),
        getChangeRequests({
          organizationId: orgId,
          currentPage: 1,
          pageSize: 100,
        } as any),
        getApprovals({
          currentPage: 1,
          pageSize: 100,
        }),
      ]);

      const changeItems = Array.isArray(changeReqRes?.data?.items)
        ? changeReqRes.data.items
        : Array.isArray(changeReqRes?.data)
          ? changeReqRes.data
          : [];

      const approvalItems = Array.isArray(approvalsRes?.data)
        ? approvalsRes.data
        : [];

      const statusCounts = countByStatus(approvalItems);
      const approvalAll =
        typeof approvalsRes?.total === "number"
          ? approvalsRes.total
          : approvalItems.length;

      setDashboardData({
        departments: deptRes?.data || [],
        users: userRes?.data || [],
        tasks: taskRes?.data || [],
        projects: projectRes?.data || [],
        projectMembers: memberRes?.data || [],
        roles: Array.isArray(roleRes?.data)
          ? roleRes.data
          : (roleRes?.data as any)?.roles || [],
        changeRequests: changeItems,
        approvals: approvalItems,
        approvalTotals: {
          all: approvalAll,
          pending: statusCounts.pending,
          approved: statusCounts.approved,
          declined: statusCounts.declined,
        },
      });
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [realUser?.organizationId]);

  useEffect(() => {
    fetchAllDashboardData();
  }, [fetchAllDashboardData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <DashboardDataContext.Provider
      value={{ ...dashboardData, isLoading, refresh: fetchAllDashboardData }}
    >
      <div className="min-h-screen bg-[#F9FAFB] px-4 py-6 sm:p-6 md:p-8 xl:px-12 2xl:px-16 w-full flex flex-col items-stretch overflow-x-hidden">
        <CreateOrganizationModal
          isOpen={isOrgModalOpen}
          onClose={() => setIsOrgModalOpen(false)}
        />

        <div className="w-full space-y-6 md:space-y-8 xl:space-y-10 2xl:space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4 xl:pb-6">
            <div id="dashboard" className="w-full sm:flex-1">
              <DashboardHeader />
            </div>

            <div className="w-full sm:w-auto flex-shrink-0">
              <button
                onClick={() => setIsOrgModalOpen(true)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 sm:py-4 bg-black text-white rounded-2xl font-black hover:bg-gray-800 transition-all shadow-xl active:scale-95 text-xs uppercase tracking-widest"
              >
                <Plus size={16} strokeWidth={3} />
                Create Organisation
              </button>
            </div>
          </div>

          <div id="dashboard_overview" className="w-full">
            <OverviewSection />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[1.8fr_1fr] 2xl:grid-cols-[2.2fr_1fr] gap-6 xl:gap-8 2xl:gap-10 items-start lg:items-stretch w-full">
            <div id="dashboard_teamlead" className="w-full overflow-hidden">
              <TeamLeadsOverview />
            </div>
            <div id="dashboard_teamactivity" className="w-full overflow-hidden">
              <TeamActivityFeed />
            </div>
          </div>
        </div>
      </div>
    </DashboardDataContext.Provider>
  );
}
