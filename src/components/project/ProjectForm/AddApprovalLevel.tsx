"use client";

import { useEffect, useState } from "react";
import { X, Loader2, ShieldCheck, CheckCircle2 } from "lucide-react";
import Pagination from "@/components/common/Pagination"; 
import { useUser } from "@/context/UserContext";
import { getApprovalLevelsAction } from "@/actions/approvalWorkflow/getApprovalWorkflow";

export interface ApprovalLevelOption {
  id: string;
  approvalLevelType: string;
  groupNames: string[];
}

interface Props {
  formData: any;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  handleSelectApprovalLevel: (id: string, level?: ApprovalLevelOption) => void;
}

const PAGE_SIZE = 10;

const getOrgId = (item: any): string => {
  const id =
    item?.organizationId ??
    item?.organisationId ??
    item?.orgId ??
    item?.organization?.id ??
    "";
  return id ? String(id) : "";
};

export default function AddApprovalLevel({
  formData,
  searchQuery,
  setSearchQuery,
  handleSelectApprovalLevel,
}: Props) {
  const { realUser } = useUser();
  const organizationId = realUser?.organizationId;

  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelOption[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedLevelType, setSelectedLevelType] = useState("");

  // Debounce the search box before it hits the query.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Any new search resets back to page 1.
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedLevelType]);

  useEffect(() => {
    if (!organizationId) {
      setIsLoading(false);
      return;
    }

    /**
     * True when a record belongs to the logged-in user's organisation.
     * Records that carry no org id are assumed to be already scoped by the API.
     */
    const belongsToOrg = (item: any) => {
      const id = getOrgId(item);
      return !id || id === String(organizationId);
    };

    const loadLevels = async () => {
      setIsLoading(true);
      try {
        const filters: { [key: string]: string | boolean } = {};
        if (selectedLevelType) {
          filters.approvalLevelType = selectedLevelType;
        }

        const res = await getApprovalLevelsAction({
          organizationId,
          currentPage,
          pageSize: PAGE_SIZE,
          search: debouncedSearch || undefined,
          filters: Object.keys(filters).length > 0 ? filters : undefined,
        });

        if (res.success) {
          const list = Array.isArray(res.data) ? res.data : [];

          // Only show levels that belong to the logged-in user's organisation
          const scoped = list.filter(
            (l: any) => l.isDeleted !== true && belongsToOrg(l),
          );

          // Don't count records we filtered out, so pagination matches what's shown
          const removed = list.length - scoped.length;

          setApprovalLevels(
            scoped.map((l: any) => ({
              id: l.id || l._id || "",
              approvalLevelType: l.approvalLevelType
                ? `${l.approvalLevelType}`
                : "Level 1",
              groupNames: (Array.isArray(l.approvalGroups)
                ? l.approvalGroups
                : []
              )
                // Hide deleted groups and groups from other organisations
                .filter((g: any) => g.isDeleted !== true && belongsToOrg(g))
                .map((g: any) => g.name || g.groupName || "Unnamed Group"),
            })),
          );
          setTotalItems(Math.max(0, (res.total || 0) - removed));
        }
      } catch (err) {
        console.error("Failed to load approval levels:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadLevels();
  }, [organizationId, currentPage, debouncedSearch, selectedLevelType]);

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  const [selectedLevelCache, setSelectedLevelCache] =
    useState<ApprovalLevelOption | null>(null);
  useEffect(() => {
    const match = approvalLevels.find((l) => l.id === formData.approvalLevelId);
    if (match) setSelectedLevelCache(match);
    if (!formData.approvalLevelId) setSelectedLevelCache(null);
  }, [approvalLevels, formData.approvalLevelId]);

  const selectedLevel = selectedLevelCache;

  return (
    <div className="space-y-6">
      <div className="rounded-b-sm border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6">
        <div className="mb-2 flex items-center">
          <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)]">
            <ShieldCheck className="h-6 w-6 text-[var(--pt-text)]" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--pt-text)]">
            Approval Level
          </h2>
        </div>
        <p className="text-sm text-[var(--pt-muted)]">
          Choose the approval level sequence this project should follow. <br />
          <span className="font-semibold text-[var(--pt-muted)]">
            Note: Only one approval level can be assigned per project.
          </span>
        </p>
      </div>

      <div className="space-y-5 px-1">
        {selectedLevel && (
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex items-center rounded-full border border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] px-3 py-1 text-sm">
              <span className="font-normal text-[var(--pt-text)]">
                {selectedLevel.approvalLevelType}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleSelectApprovalLevel(selectedLevel.id, selectedLevel)
                }
                className="ml-1.5 text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
              >
                <X size={14} />
              </button>
            </div>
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
          ) : approvalLevels.length === 0 ? (
            <div className="py-10 text-center text-sm font-medium text-[var(--pt-muted)]">
              No approval levels found for your organization.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr,180px] items-center border-b border-[var(--pt-border)] px-4 py-2">
                <span className="text-sm font-bold text-[var(--pt-text)]">
                  Level
                </span>
                <span className="pr-2 text-right text-sm font-bold text-[var(--pt-text)]">
                  Groups
                </span>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {approvalLevels.map((level) => {
                  const isChecked = formData.approvalLevelId === level.id;

                  return (
                    <div
                      key={level.id}
                      className={`group grid cursor-pointer grid-cols-[1fr,180px] items-start border-b border-[var(--pt-border)] px-4 py-3 transition-colors ${
                        isChecked
                          ? "bg-[var(--pt-accent-soft)]"
                          : "hover:bg-[var(--pt-surface-hover)]"
                      }`}
                      onClick={() => handleSelectApprovalLevel(level.id, level)}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          checked={isChecked}
                          readOnly
                          className="mt-0.5 h-4 w-4 shrink-0 border-[var(--pt-border)] text-[var(--pt-accent)]"
                        />
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                              isChecked
                                ? "border-[var(--pt-accent-soft)] bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
                                : "border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
                            }`}
                          >
                            <CheckCircle2 size={16} />
                          </div>
                          <div className="flex min-w-0 flex-col">
                            <p className="truncate text-sm leading-tight font-bold text-[var(--pt-text)]">
                              {level.approvalLevelType}
                            </p>
                            <p className="truncate text-[12px] text-[var(--pt-muted)]">
                              ID: {level.id}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap justify-end gap-1 pr-2">
                        {level.groupNames.length > 0 ? (
                          level.groupNames.map((name, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center rounded-md border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-2 py-0.5 text-[10px] font-medium text-[var(--pt-text)]"
                            >
                              {name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[12px] text-[var(--pt-muted)] italic">
                            No groups
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination footer */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                pageSize={PAGE_SIZE}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}