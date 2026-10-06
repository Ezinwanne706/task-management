"use client";

import React, {
  useEffect,
  useState,
  createContext,
  useContext,
  useCallback,
  useMemo,
} from "react";
import { Plus, Loader2 } from "lucide-react";
import Cookies from "js-cookie";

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

interface DashboardDataState {
  users: User[];
  tasks: any[];
  departments: any[];
  projects: any[];
  projectMembers: any[];
  roles: any[];
  changeRequests: any[];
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
      <h1 className="font-dm-sans text-2xl leading-tight font-semibold tracking-[-0.02em] text-[var(--pt-text)] md:text-[28px] xl:text-[32px] 2xl:text-[36px]">
        Executive Dashboard
      </h1>
      <p className="font-dm-sans mt-1 text-sm font-medium text-[var(--pt-muted)] md:text-base xl:text-lg">
        Organization-wide overview and team performance metrics
      </p>
    </div>
  );
}

function hasExistingOrganization(organizationId?: string | null): boolean {
  if (organizationId && String(organizationId).trim()) return true;
  try {
    if (Cookies.get("organizationId")) return true;
    if (Cookies.get("organizationName")) return true;
    if (typeof window !== "undefined") {
      if (sessionStorage.getItem("organizationId")) return true;
      if (sessionStorage.getItem("organizationName")) return true;
    }
  } catch {
    /* ignore */
  }
  return false;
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
  });

  const showCreateOrgButton = useMemo(() => {
    return !hasExistingOrganization(realUser?.organizationId);
  }, [realUser?.organizationId]);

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
      ]);

      const changeItems = Array.isArray(changeReqRes?.data?.items)
        ? changeReqRes.data.items
        : Array.isArray(changeReqRes?.data)
          ? changeReqRes.data
          : [];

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

  const handleOrgSuccess = useCallback(() => {
    setIsOrgModalOpen(false);
    void fetchAllDashboardData();
  }, [fetchAllDashboardData]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--pt-bg)] p-4">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--pt-accent)]" />
      </div>
    );
  }

  return (
    <DashboardDataContext.Provider
      value={{ ...dashboardData, isLoading, refresh: fetchAllDashboardData }}
    >
      <div className="flex min-h-screen w-full flex-col items-stretch overflow-x-hidden bg-[var(--pt-bg)] px-4 py-6 sm:p-6 md:p-8 xl:px-12 2xl:px-16">
        <CreateOrganizationModal
          isOpen={isOrgModalOpen}
          onClose={() => setIsOrgModalOpen(false)}
          onSuccess={handleOrgSuccess}
        />

        <div className="w-full space-y-6 md:space-y-8 xl:space-y-10 2xl:space-y-12">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[var(--pt-border)] pb-4 sm:flex-row sm:items-center xl:pb-6">
            <div id="dashboard" className="w-full sm:flex-1">
              <DashboardHeader />
            </div>

            {showCreateOrgButton && (
              <div className="w-full shrink-0 sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsOrgModalOpen(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--pt-text)] px-6 py-3.5 text-xs font-black tracking-widest text-[var(--pt-bg)] uppercase shadow-xl transition-all hover:opacity-90 active:scale-95 sm:w-auto sm:px-8 sm:py-4"
                >
                  <Plus size={16} strokeWidth={3} />
                  Create Organisation
                </button>
              </div>
            )}
          </div>

          <div id="dashboard_overview" className="w-full">
            <OverviewSection />
          </div>

          <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-stretch xl:grid-cols-[1.8fr_1fr] xl:gap-8 2xl:grid-cols-[2.2fr_1fr] 2xl:gap-10">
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
