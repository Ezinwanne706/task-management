"use client";

import { useEffect, useState } from "react";
import { X, Loader2, Search, ChevronDown } from "lucide-react";
import Pagination from "@/components/common/Pagination"; 
import { User } from "@/actions/users/getAllUsers";
import { useUser } from "@/context/UserContext";

interface Props {
  formData: any;
  users: User[];
  departments: any[];
  isLoading: boolean;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleToggleTeamLead: (id: string) => void;
  handleRemoveTeamLead: (id: string) => void;
}

const PAGE_SIZE = 10;

export default function AddMembersStep({
  formData,
  users,
  departments,
  isLoading,
  searchQuery,
  setSearchQuery,
  handleToggleTeamLead,
  handleRemoveTeamLead,
}: Props) {
  const { realUser } = useUser();
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLeads = users.filter((lead) => {
    const matchesOrg =
      String(lead.organizationId) === String(realUser?.organizationId);
    const matchesSearch =
      `${lead.firstName} ${lead.lastName} ${lead.email || ""}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesDept =
      !selectedDepartment || String(lead.departmentId) === selectedDepartment;

    return matchesOrg && matchesSearch && matchesDept;
  });

  // Any new search or department filter resets back to page 1.
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDepartment]);

  const totalItems = filteredLeads.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLeads = filteredLeads.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="space-y-6">
      <div className="rounded-b-sm border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6">
        <div className="mb-2 flex items-center">
          <img
            src="/Members.svg"
            alt="Members"
            className="mr-4 h-12 w-12 flex-shrink-0"
          />
          <h2 className="text-2xl font-bold text-[var(--pt-text)]">
            Add Members
          </h2>
        </div>
        <p className="text-sm text-[var(--pt-muted)]">
          Invite other leads who will be working on this project. <br />
          <span className="font-semibold text-[var(--pt-muted)]">
            Note: You are automatically added as a member.
          </span>
        </p>
      </div>

      <div className="space-y-5 px-1">
        {/* Search and Department Filter - Side by Side */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[var(--pt-muted)]" />
            <input
              type="text"
              placeholder="Find a member by name or email"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] py-3 pr-6 pl-12 text-base text-[var(--pt-text)] shadow-sm outline-none transition placeholder:text-[var(--pt-muted)] focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
            />
          </div>

          {/* Department Filter Dropdown */}
          <div className="relative">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full cursor-pointer appearance-none rounded-xl border-2 border-[var(--pt-border)] bg-[var(--pt-surface)] px-4 py-3 text-base text-[var(--pt-text)] shadow-sm outline-none transition focus:border-[var(--pt-accent)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
            >
              <option value="">All Departments</option>
              {Array.isArray(departments) &&
                departments.map((dept) => (
                  <option
                    key={dept.id || dept.departmentId}
                    value={dept.id || dept.departmentId}
                  >
                    {dept.name || dept.departmentName}
                  </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-[var(--pt-muted)]" />
          </div>
        </div>

        {(formData.teamLeads.length > 0 || realUser?.userId) && (
          <div className="flex flex-wrap gap-2">
            {realUser?.userId && (
              <div className="inline-flex items-center rounded-full border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] px-3 py-1 text-sm">
                <span className="font-normal text-[var(--pt-text)]">
                  You (Creator)
                </span>
              </div>
            )}
            {formData.teamLeads.map((id: string) => {
              if (id === realUser?.userId) return null;
              const lead = users.find(
                (l) => String(l.id || l.userId) === String(id),
              );
              if (!lead) return null;
              return (
                <div
                  key={id}
                  className="inline-flex items-center rounded-full border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] px-3 py-1 text-sm"
                >
                  <span className="font-normal text-[var(--pt-text)]">
                    {lead.firstName} {lead.lastName}
                  </span>
                  <button
                    onClick={() => handleRemoveTeamLead(id)}
                    className="ml-1.5 text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
                  >
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 text-[var(--pt-muted)]">
              <Loader2
                className="animate-spin text-[var(--pt-muted)]"
                size={24}
              />
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="py-10 text-center text-sm font-medium text-[var(--pt-muted)]">
              No members found matching your filters.
            </div>
          ) : (
            <div className="overflow-hidden">
              <div className="grid grid-cols-[1fr,200px] items-center border-b border-[var(--pt-border)] px-4 py-2">
                <span className="text-sm font-bold text-[var(--pt-text)]">
                  Name{" "}
                </span>
                <span className="pr-4 text-right text-sm font-bold text-[var(--pt-text)]">
                  Department
                </span>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {paginatedLeads.map((lead) => {
                  const isCreator =
                    String(lead.id) === String(realUser?.userId) ||
                    String(lead.userId) === String(realUser?.userId);
                  const isChecked =
                    formData.teamLeads.includes(lead.id) || isCreator;

                  const userDept = Array.isArray(departments)
                    ? departments.find(
                        (d) =>
                          String(d.id || d.departmentId) ===
                          String(lead.departmentId),
                      )
                    : null;

                  return (
                    <div
                      key={lead.id}
                      className={`group grid grid-cols-[1fr,200px] items-center border-b border-[var(--pt-border)] px-4 py-3 transition-colors ${
                        isCreator
                          ? "cursor-default opacity-90"
                          : "cursor-pointer"
                      } ${
                        isChecked
                          ? "hover:bg-[var(--pt-accent-soft)]"
                          : "hover:bg-[var(--pt-surface-hover)]"
                      }`}
                      onClick={() =>
                        !isCreator && handleToggleTeamLead(lead.id)
                      }
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          readOnly
                          className={`h-4 w-4 shrink-0 rounded border-[var(--pt-border)] text-[var(--pt-accent)] ${isCreator ? "accent-[var(--pt-muted)]" : ""}`}
                        />
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                              isChecked
                                ? "border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
                                : "border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
                            }`}
                          >
                            {lead.firstName?.[0]}
                            {lead.lastName?.[0]}
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <p className="truncate text-sm leading-tight font-bold">
                              {lead.firstName} {lead.lastName}{" "}
                              {isCreator && (
                                <span className="ml-1 text-[10px] text-[var(--pt-accent)]">
                                  (You)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-[12px]">{lead.email}</p>
                          </div>
                        </div>
                      </div>

                      <div className="pr-4 text-right">
                        <span className="text-[13px] font-medium">
                          {userDept
                            ? userDept.name || userDept.departmentName
                            : "General"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}