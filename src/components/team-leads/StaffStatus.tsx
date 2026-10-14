"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Loader2,
  FolderOpenDot,
  AlertTriangle,
  UserPlus,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import toast from "react-hot-toast";
import { useUser } from "@/context/UserContext";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import Pagination from "@/components/common/Pagination";
import InvitedUsersTable from "@/components/team-leads/InvitedUsers";
import LeadsDetails from "@/components/team-leads/LeadsDetails/LeadsDetails";
import InviteLead from "@/components/team-leads/InviteTeamLead";

import { getRolesAction } from "@/actions/roles/getAllRoles";
import { getUsersAction } from "@/actions/users/getAllUsers";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { getMembers } from "@/actions/members/getMembers";
import { getUserInvites } from "@/actions/invite/getUserInvites";
import { deleteUserInvite } from "@/actions/invite/deleteUserInvite";

interface InviteItem {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phoneNumber?: string;
  userType?: string;
  createdBy: string;
  status: string;
  createdAt: string;
  inviteExpiryTime: string;
}

const PAGE_SIZE = 10;

const USER_TYPES = [
  { id: "ALL", name: "All User Types" },
  { id: "MANAGEMENTSTAFF", name: "Management Staff" },
  { id: "TEAMLEAD", name: "Team Lead" },
];

const StaffStatus: React.FC = () => {
  const { realUser } = useUser();
  const ORGANIZATION_ID = realUser?.organizationId;

  const [viewMode, setViewMode] = useState<"members" | "invited">("members");
  const [users, setUsers] = useState<any[]>([]);
  const [invitedUsers, setInvitedUsers] = useState<InviteItem[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isTypeFilterOpen, setIsTypeFilterOpen] = useState(false);
  const [selectedUserType, setSelectedUserType] = useState("ALL");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const [selectedInviteForAction, setSelectedInviteForAction] = useState<
    any | null
  >(null);
  const [inviteToDelete, setInviteToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchData = useCallback(
    async (userTypeFilter: string, page: number) => {
      if (!ORGANIZATION_ID) return;

      setLoading(true);
      try {
        if (viewMode === "members") {
          const userParams: Record<string, string | number> = {
            organizationId: ORGANIZATION_ID,
            currentPage: page,
            pageSize: PAGE_SIZE,
          };

          if (userTypeFilter !== "ALL") userParams.userType = userTypeFilter;
          if (searchTerm) userParams.search = searchTerm;

          const [roleRes, deptRes, userRes] = await Promise.all([
            getRolesAction({ pageSize: 100, organizationId: ORGANIZATION_ID }),
            getDepartmentsAction({ pageSize: 100 }),
            getUsersAction(userParams),
          ]);

          const depts = Array.isArray(deptRes.data)
            ? deptRes.data
            : deptRes.data?.departments || [];
          const rolesData = Array.isArray(roleRes.data)
            ? roleRes.data
            : roleRes.data?.roles || [];

          if (userRes.success) {
            setTotalPages(userRes.pagination?.totalPages || 1);
            setTotalCount(userRes.total || 0);
          }

          const dataArray = userRes.data || [];
          const usersWithMetrics = await Promise.all(
            dataArray.map(async (user: any) => {
              const memberRes = await getMembers({
                userId: user.id,
                pageSize: 100,
              });
              const membershipCount = memberRes.success
                ? memberRes.data.length
                : 0;

              const taskRes = await getTasksAction({
                assigneeId: user.id,
                pageSize: 100,
              } as any);
              const rawTasks = Array.isArray(taskRes?.data?.tasks)
                ? taskRes.data.tasks
                : Array.isArray(taskRes.data)
                  ? taskRes.data
                  : [];
              const tasks = rawTasks.filter((t: any) =>
                t.assignees?.some(
                  (a: any) =>
                    String(a.organizationId) === String(ORGANIZATION_ID),
                ),
              );

              const doneTasks = tasks.filter((t: any) =>
                ["DONE", "COMPLETED"].includes(
                  (t.taskStatus || t.status || "").toUpperCase(),
                ),
              );
              const overdueCount = tasks.filter((t: any) => {
                const status = (t.taskStatus || t.status || "").toUpperCase();
                const deadline = t.deadline || t.dueDate;
                return (
                  !["DONE", "COMPLETED"].includes(status) &&
                  deadline &&
                  new Date(deadline).getTime() < Date.now()
                );
              }).length;

              const completionPct =
                tasks.length > 0 ? (doneTasks.length / tasks.length) * 100 : 0;
              const dept = depts.find(
                (d: any) =>
                  String(d.id || d.departmentId) === String(user.departmentId),
              );

              return {
                ...user,
                overdue: overdueCount,
                completionRate: completionPct,
                activeProjects: membershipCount,
                deptName: dept ? dept.name || dept.departmentName : "General",
              };
            }),
          );

          setUsers(usersWithMetrics);
          setRoles(rolesData);
          setDepartments(depts);
        } else {
          const inviteRes = await getUserInvites({
            organizationId: ORGANIZATION_ID,
            currentPage: page,
            pageSize: PAGE_SIZE,
            search: searchTerm,
          });

          if (inviteRes) {
            setInvitedUsers(inviteRes.items || []);
            setTotalPages(inviteRes.totalPages || 1);
            setTotalCount(inviteRes.totalItems || 0);
          }
        }
      } catch {
        toast.error("Failed to sync data");
      } finally {
        setLoading(false);
      }
    },
    [ORGANIZATION_ID, searchTerm, viewMode],
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchData(selectedUserType, currentPage);
    }, 400);
    return () => clearTimeout(handler);
  }, [fetchData, selectedUserType, currentPage]);

  const handleConfirmDelete = async () => {
    if (!inviteToDelete) return;
    setIsDeleting(true);
    try {
      await deleteUserInvite(inviteToDelete.id);
      toast.success("Invite deleted successfully");
      fetchData(selectedUserType, currentPage);
      setInviteToDelete(null);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to delete invite";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTypeChange = (typeId: string) => {
    setSelectedUserType(typeId);
    setIsTypeFilterOpen(false);
    setCurrentPage(1);
  };

  const avgComp =
    users.length > 0
      ? users.reduce((acc, curr) => acc + curr.completionRate, 0) / users.length
      : 0;

  const getPerformanceLabel = (rate: number) => {
    if (rate > 75) return "Above Average";
    if (rate >= 45) return "Average";
    return "Below Average";
  };

  return (
    <div className="relative min-h-screen space-y-6 rounded-xl bg-[var(--pt-bg)]">
      {/* Tabs */}
      <div className="flex w-fit rounded-lg bg-[var(--pt-surface-hover)] p-1">
        <button
          type="button"
          onClick={() => {
            setViewMode("members");
            setCurrentPage(1);
          }}
          className={`rounded-md px-4 py-2 text-sm font-bold transition-all ${
            viewMode === "members"
              ? "bg-[var(--pt-text)] text-[var(--pt-bg)] shadow-sm"
              : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          }`}
        >
          Staff Members
        </button>
        <button
          type="button"
          onClick={() => {
            setViewMode("invited");
            setCurrentPage(1);
          }}
          className={`rounded-md px-4 py-2 text-sm font-bold transition-all ${
            viewMode === "invited"
              ? "bg-[var(--pt-text)] text-[var(--pt-bg)] shadow-sm"
              : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
          }`}
        >
          Invited Users
        </button>
      </div>

      {/* Overview – uses theme metric tokens */}
      {viewMode === "members" && (
        <div className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-[var(--pt-text)]">
            Overview
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Total Staff */}
            <div className="rounded-xl border border-[var(--pt-metric-blue-border)] bg-[var(--pt-metric-blue-bg)] p-5">
              <div className="mb-3 flex items-center gap-2">
                <Image
                  src="/Calendar Mark-2.svg"
                  width={18}
                  height={18}
                  alt="icon"
                />
                <h3 className="text-sm font-medium text-[var(--pt-text)]">
                  Total Staff
                </h3>
              </div>
              <p className="text-3xl font-bold tracking-tight text-[var(--pt-text)]">
                {totalCount.toString().padStart(2, "0")}
              </p>
              <p className="mt-1 text-xs text-[var(--pt-muted)]">
                Across{" "}
                {selectedUserType === "ALL"
                  ? "Management & Team Leads"
                  : selectedUserType}
              </p>
            </div>

            {/* Average Completion */}
            <div className="rounded-xl border border-[var(--pt-metric-green-border)] bg-[var(--pt-metric-green-bg)] p-5">
              <div className="mb-3 flex items-center gap-2">
                <Image
                  src="/Calendar Mark-3.svg"
                  width={18}
                  height={18}
                  alt="icon"
                />
                <h3 className="text-sm font-medium text-[var(--pt-text)]">
                  Average Completion
                </h3>
              </div>
              <p className="text-3xl font-bold tracking-tight text-[var(--pt-text)]">
                {Math.round(avgComp)}%
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[var(--pt-metric-green-border)]">
                {getPerformanceLabel(avgComp)}
              </p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner
          size="lg"
          message={
            viewMode === "members"
              ? "Loading staff..."
              : "Loading invitations..."
          }
        />
      ) : viewMode === "members" ? (
        <div className="rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm">
          <div className="mb-6 flex flex-col items-start justify-between space-y-4 lg:flex-row lg:items-center lg:space-y-0">
            <h2 className="text-xl font-bold capitalize text-[var(--pt-text)]">
              {USER_TYPES.find((t) => t.id === selectedUserType)?.name}
            </h2>

            <div className="flex w-full flex-col items-stretch space-y-2 sm:flex-row sm:items-center sm:space-x-2 sm:space-y-0 lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pt-muted)]" />
                <input
                  type="text"
                  placeholder="Search staff..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] py-2.5 pl-10 pr-4 text-sm text-[var(--pt-text)] outline-none focus:border-[var(--pt-accent)]"
                />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsTypeFilterOpen(!isTypeFilterOpen)}
                  className="flex min-w-[200px] items-center justify-between rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-4 py-2.5 text-sm font-bold text-[var(--pt-text)] hover:bg-[var(--pt-surface)]"
                >
                  {USER_TYPES.find((t) => t.id === selectedUserType)?.name}
                  <span className="ml-2 text-[10px] opacity-50">▼</span>
                </button>
                {isTypeFilterOpen && (
                  <div className="absolute right-0 top-full z-50 mt-1 w-full overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-1 shadow-xl sm:w-64">
                    {USER_TYPES.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        className={`mb-1 block w-full rounded-lg px-4 py-2 text-left text-sm transition-all ${
                          selectedUserType === type.id
                            ? "bg-[var(--pt-accent)] font-bold text-white"
                            : "text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                        }`}
                        onClick={() => handleTypeChange(type.id)}
                      >
                        {type.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {users.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--pt-surface-hover)]">
                <UserPlus className="h-10 w-10 text-[var(--pt-muted)]" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-[var(--pt-text)]">
                No staff members found
              </h3>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
                {users.map((user) => {
                  const roleData = roles.find(
                    (r) => String(r.id) === String(user.roleId),
                  );
                  return (
                    <div
                      key={user.id}
                      className="relative flex flex-col justify-between rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                    >
                      <div>
                        <div className="absolute right-6 top-6 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-3 py-1 text-[10px] font-bold uppercase text-[var(--pt-muted)]">
                          {user.deptName}
                        </div>
                        <div className="mb-6 flex items-start gap-4">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] text-xl font-bold uppercase text-[var(--pt-accent)]">
                            {user.firstName?.[0]}
                            {user.lastName?.[0]}
                          </div>
                          <div className="pr-16">
                            <h3 className="mb-2 truncate text-lg font-bold capitalize leading-none text-[var(--pt-text)]">
                              {user.firstName} {user.lastName}
                            </h3>
                            <p className="text-[11px] font-black uppercase tracking-wider text-[var(--pt-muted)]">
                              {roleData
                                ? roleData.name.replace(/_/g, " ")
                                : user.userType?.replace(/_/g, " ") || "Staff"}
                            </p>
                          </div>
                        </div>
                        <div className="mb-6 flex items-center gap-6 text-sm font-bold text-[var(--pt-muted)]">
                          <span className="flex items-center gap-1.5">
                            <FolderOpenDot
                              size={14}
                              className="text-[var(--pt-accent)]"
                            />{" "}
                            {user.activeProjects} Projects
                          </span>
                          <span
                            className={`flex items-center gap-1.5 ${
                              user.overdue > 0 ? "text-red-500" : ""
                            }`}
                          >
                            <AlertTriangle size={14} />
                            {user.overdue} Overdue
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="mb-6">
                          <div className="mb-2 flex items-center justify-between">
                            <p className="text-xs font-bold text-[var(--pt-muted)]">
                              Completion Rate
                            </p>
                            <span className="text-sm font-bold text-[var(--pt-accent)]">
                              {Math.round(user.completionRate)}%
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${user.completionRate}%` }}
                              transition={{ duration: 0.8 }}
                              className="h-full rounded-full bg-[var(--pt-accent)]"
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedLeadId(user.id)}
                          className="flex w-fit items-center py-2 pr-4 text-xs font-bold text-[var(--pt-accent)] transition-transform hover:translate-x-1"
                        >
                          View Profile
                          <Image
                            src="/oui_arrow-right.svg"
                            width={16}
                            height={16}
                            className="ml-2"
                            alt="arrow"
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={totalCount}
                  pageSize={PAGE_SIZE}
                  loading={loading}
                  onPageChange={setCurrentPage}
                />
              )}
            </>
          )}
        </div>
      ) : (
        <InvitedUsersTable
          data={invitedUsers}
          loading={loading}
          onUpdate={(invite) => setSelectedInviteForAction(invite)}
          onDelete={(invite) => setInviteToDelete(invite)}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalCount}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}

      <InviteLead
        isOpen={!!selectedInviteForAction}
        onClose={() => setSelectedInviteForAction(null)}
        inviteData={selectedInviteForAction}
        onSuccess={() => {
          setSelectedInviteForAction(null);
          fetchData(selectedUserType, currentPage);
        }}
      />

      <AnimatePresence>
        {inviteToDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
              onClick={() => setInviteToDelete(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-[110] m-auto h-fit w-[90%] max-w-md rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 text-center shadow-2xl"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-950/40">
                <AlertCircle size={32} />
              </div>
              <h3 className="mb-2 text-xl font-bold text-[var(--pt-text)]">
                Delete Invitation?
              </h3>
              <p className="mb-8 text-sm text-[var(--pt-muted)]">
                Are you sure you want to delete the invite for{" "}
                <span className="font-bold text-[var(--pt-text)]">
                  {inviteToDelete.email}
                </span>
                ?
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setInviteToDelete(null)}
                  className="flex-1 rounded-xl border border-[var(--pt-border)] px-4 py-3 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600"
                >
                  {isDeleting ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    "Yes, Delete"
                  )}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedLeadId && (
          <>
            <div
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
              onClick={() => setSelectedLeadId(null)}
            />
            <motion.div
              className="fixed right-0 top-0 z-50 h-screen w-full overflow-hidden bg-[var(--pt-surface)] shadow-2xl md:w-3/4 lg:w-2/3"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <LeadsDetails
                leadId={selectedLeadId}
                onClose={() => setSelectedLeadId(null)}
                roles={roles}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StaffStatus;
