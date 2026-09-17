"use client";

import { useEffect, useState } from "react";
import { X, Loader2, Search, ShieldCheck, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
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

const LEVEL_TYPES = [
  "ONE_LEVEL",
  "TWO_LEVEL",
  "THREE_LEVEL",
  "FOUR_LEVEL",
  "FIVE_LEVEL",
  "SIX_LEVEL",
  "SEVEN_LEVEL",
  "EIGHT_LEVEL",
  "NINE_LEVEL",
  "TEN_LEVEL",
];

export default function AddApprovalLevel({
  formData,
  searchQuery,
  setSearchQuery,
  handleSelectApprovalLevel,
}: Props) {
  const { realUser } = useUser();
  const organizationId = realUser?.organizationId;

  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevelOption[]>([]);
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
          setApprovalLevels(
            list
              .filter((l: any) => l.isDeleted !== true)
              .map((l: any) => ({
                id: l.id || l._id || "",
                approvalLevelType: l.approvalLevelType ? `${l.approvalLevelType}` : "Level 1",
                groupNames: (Array.isArray(l.approvalGroups) ? l.approvalGroups : [])
                  .filter((g: any) => g.isDeleted !== true)
                  .map((g: any) => g.name || g.groupName || "Unnamed Group"),
              }))
          );
          setTotalItems(res.total || 0);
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

  const [selectedLevelCache, setSelectedLevelCache] = useState<ApprovalLevelOption | null>(null);
  useEffect(() => {
    const match = approvalLevels.find((l) => l.id === formData.approvalLevelId);
    if (match) setSelectedLevelCache(match);
    if (!formData.approvalLevelId) setSelectedLevelCache(null);
  }, [approvalLevels, formData.approvalLevelId]);

  const selectedLevel = selectedLevelCache;

  return (
    <div className="space-y-6">
      <div className="border border-gray-200 bg-gray-200 p-6 rounded-b-sm">
        <div className="flex items-center mb-2">
          <div className="w-12 h-12 mr-4 flex-shrink-0 rounded-xl bg-white border border-gray-200 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-gray-700" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Approval Level</h2>
        </div>
        <p className="text-sm text-gray-600">
          Choose the approval level sequence this project should follow. <br />
          <span className="text-gray-600 font-semibold">
            Note: Only one approval level can be assigned per project.
          </span>
        </p>
      </div>

      <div className="space-y-5 px-1">
        {/* Dropdown and Search Bar Side by Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Level Type Dropdown */}
          {/* <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Filter by Level Type
            </label>
            <select
              value={selectedLevelType}
              onChange={(e) => setSelectedLevelType(e.target.value)}
              className="w-full rounded-xl border-2 border-gray-200 py-3 px-4 outline-none focus:border-gray-500 text-base shadow-sm"
            >
              <option value="">All Level Types</option>
              {LEVEL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div> */}

          {/* Group Search Bar */}
          {/* <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Search Groups
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Find an approval group..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border-2 border-gray-200 py-3 pl-12 pr-6 outline-none focus:border-gray-500 text-base shadow-sm placeholder:text-gray-300"
              />
            </div>
          </div> */}
        </div>

        {selectedLevel && (
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-sm">
              <span className="text-gray-950 font-normal">{selectedLevel.approvalLevelType}</span>
              <button
                type="button"
                onClick={() => handleSelectApprovalLevel(selectedLevel.id, selectedLevel)}
                className="ml-1.5 text-gray-500"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="py-10 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="animate-spin text-gray-600" size={24} />
            </div>
          ) : approvalLevels.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-400 font-medium">
              No approval levels found for your organization.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr,180px] items-center px-4 py-2 border-b border-gray-100">
                <span className="text-sm font-bold text-gray-900">Level</span>
                <span className="text-sm font-bold text-gray-900 text-right pr-2">Groups</span>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {approvalLevels.map((level) => {
                  const isChecked = formData.approvalLevelId === level.id;

                  return (
                    <div
                      key={level.id}
                      className={`grid grid-cols-[1fr,180px] items-start px-4 py-3 border-b border-gray-50 transition-colors cursor-pointer group
                        ${isChecked ? "bg-blue-50" : "hover:bg-gray-50"}`}
                      onClick={() => handleSelectApprovalLevel(level.id, level)}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          checked={isChecked}
                          readOnly
                          className="h-4 w-4 border-gray-300 text-blue-600 shrink-0 mt-0.5"
                        />
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center border ${
                              isChecked
                                ? "bg-blue-100 border-blue-200 text-blue-600"
                                : "bg-gray-100 border-gray-200 text-gray-500"
                            }`}
                          >
                            <CheckCircle2 size={16} />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <p className="text-sm font-bold truncate leading-tight">
                              {level.approvalLevelType}
                            </p>
                            <p className="text-[12px] text-gray-400 truncate">
                              ID: {level.id}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="pr-2 flex flex-wrap gap-1 justify-end">
                        {level.groupNames.length > 0 ? (
                          level.groupNames.map((name, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-[10px] font-medium"
                            >
                              {name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[12px] text-gray-400 italic">No groups</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination footer */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                  <span className="text-[12px] text-gray-400 font-medium">
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      disabled={currentPage === 1}
                      className="flex items-center justify-center w-7 h-7 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="flex items-center justify-center w-7 h-7 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}