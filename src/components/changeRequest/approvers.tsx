"use client";

import React, { useState, useEffect } from "react";
import { Layers, Search, X, Loader2 } from "lucide-react";
import { fetchData } from "@/utils/fetchData";
import Cookies from "js-cookie";

interface StepProps {
  data: any;
  updateFields: (fields: any) => void;
  errors?: Record<string, string>;
}

interface ApprovalGroup {
  id: string;
  name: string;
}

interface ApprovalLevel {
  id: string;
  levelType: number;
  approvalGroups: ApprovalGroup[];
  status?: string;
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
  isDeleted?: boolean;
}

const BASE_URL =
  process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
  process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL;

const getLevelTypeDisplay = (levelType: number): string => {
  const map: Record<number, string> = {
    1: "Level One",
    2: "Level Two",
    3: "Level Three",
    4: "Level Four",
    5: "Level Five",
    6: "Level Six",
  };
  return map[levelType] || `Level ${levelType}`;
};

const getApprovalLevels = async ({
  organizationId,
}: {
  organizationId?: string;
}): Promise<{ success: boolean; data: ApprovalLevel[] }> => {
  try {
    const token = Cookies.get("accessToken");
    const allLevels: ApprovalLevel[] = [];

    // Load multiple pages; do NOT filter by a single levelType
    for (const page of [1, 2, 3, 4, 5]) {
      const queryParams = new URLSearchParams();
      if (organizationId) {
        queryParams.append("organizationId", organizationId);
      }
      queryParams.append("currentPage", String(page));
      queryParams.append("pageSize", "100");
      queryParams.append("sortBy", "createdAt");
      queryParams.append("sortOrder", "ASC");

      const url = `${BASE_URL}/api/v1/approval-levels?${queryParams.toString()}`;

      const response = await fetchData<any>(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });

      let pageItems: ApprovalLevel[] = [];
      if (response?.data?.items && Array.isArray(response.data.items)) {
        pageItems = response.data.items;
      } else if (response?.data?.data && Array.isArray(response.data.data)) {
        pageItems = response.data.data;
      } else if (response?.data && Array.isArray(response.data)) {
        pageItems = response.data;
      } else if (Array.isArray(response)) {
        pageItems = response;
      }

      allLevels.push(...pageItems);

      const totalPages = response?.data?.totalPages;
      if (typeof totalPages === "number" && page >= totalPages) break;
      if (pageItems.length < 100) break;
    }

    // De-dupe by id
    const unique = Array.from(
      new Map(allLevels.map((l) => [l.id, l])).values(),
    );

    return {
      success: unique.length > 0,
      data: unique,
    };
  } catch {
    return { success: false, data: [] };
  }
};

export default function ApproversSection({
  data,
  updateFields,
  errors = {},
}: StepProps) {
  const [approvalLevels, setApprovalLevels] = useState<ApprovalLevel[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const selectedIds: string[] = data?.selectedLevelIds || [];

  const getOrganizationId = (): string | undefined => {
    try {
      return Cookies.get("organizationId") || undefined;
    } catch {
      return undefined;
    }
  };

  useEffect(() => {
    fetchApprovalLevels();
  }, []);

  const fetchApprovalLevels = async () => {
    setLoadingLevels(true);
    try {
      const organizationId = getOrganizationId();
      const result = await getApprovalLevels({ organizationId });
      setApprovalLevels(result.success ? result.data : []);
    } catch {
      setApprovalLevels([]);
    } finally {
      setLoadingLevels(false);
    }
  };

  const handleToggleLevelSelection = (levelId: string) => {
    const exists = selectedIds.includes(levelId);
    const updated = exists
      ? selectedIds.filter((id) => id !== levelId)
      : [...selectedIds, levelId];
    updateFields({ selectedLevelIds: updated });
  };

  const filteredLevels = approvalLevels.filter((level) => {
    const levelTypeDisplay = getLevelTypeDisplay(level.levelType);
    const searchLower = searchTerm.toLowerCase();
    return (
      levelTypeDisplay.toLowerCase().includes(searchLower) ||
      (level.approvalGroups || []).some((group) =>
        (group.name || "").toLowerCase().includes(searchLower),
      )
    );
  });

  const allFilteredSelected =
    filteredLevels.length > 0 &&
    filteredLevels.every((lvl) => selectedIds.includes(lvl.id));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allVisibleIds = filteredLevels.map((lvl) => lvl.id);
      updateFields({
        selectedLevelIds: Array.from(
          new Set([...selectedIds, ...allVisibleIds]),
        ),
      });
    } else {
      const visibleIds = filteredLevels.map((lvl) => lvl.id);
      updateFields({
        selectedLevelIds: selectedIds.filter((id) => !visibleIds.includes(id)),
      });
    }
  };

  return (
    <div className="space-y-6 duration-200 animate-in fade-in">
      <div className="flex items-start gap-3 p-4 border border-gray-100 bg-gray-50 rounded-2xl">
        <div className="p-2 text-blue-600 bg-white border border-gray-100 rounded-lg shadow-sm">
          <Layers size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Approval Level</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {loadingLevels
              ? "Loading approval levels..."
              : approvalLevels.length === 0
                ? "No approval levels configured. Please contact your administrator."
                : "Select your specific workflow tier for change request authorization"}
          </p>
          {errors.approvalLevel && (
            <p className="mt-1 text-xs text-red-500">{errors.approvalLevel}</p>
          )}
        </div>
      </div>

      <div className="relative flex items-center">
        <Search className="absolute left-3.5 text-gray-400" size={16} />
        <input
          type="text"
          placeholder={
            loadingLevels ? "Loading levels..." : "Find a level or group..."
          }
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-400 transition-all shadow-2xs"
          disabled={loadingLevels}
        />
        {loadingLevels && (
          <Loader2 className="absolute w-4 h-4 text-gray-400 right-3 animate-spin" />
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 p-1">
          {selectedIds.map((id) => {
            const levelItem = approvalLevels.find((item) => item.id === id);
            if (!levelItem) return null;
            const groups = (levelItem.approvalGroups || [])
              .map((g) => g.name)
              .join(", ");
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 border border-gray-200 text-gray-700 rounded-full text-xs font-medium shadow-2xs"
              >
                {getLevelTypeDisplay(levelItem.levelType)}
                {groups ? ` · ${groups}` : ""}
                <button
                  type="button"
                  onClick={() => handleToggleLevelSelection(id)}
                  className="flex items-center text-gray-400 transition-colors hover:text-red-500"
                >
                  <X size={12} />
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className="overflow-hidden bg-white border border-gray-100 shadow-xs rounded-xl">
        {loadingLevels ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="w-6 h-6 text-gray-400 animate-spin" />
            <span className="ml-2 text-sm text-gray-400">
              Loading approval levels...
            </span>
          </div>
        ) : approvalLevels.length === 0 ? (
          <div className="py-10 font-medium text-center text-gray-400">
            No approval records available.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-bold text-gray-500 tracking-wider uppercase">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    className="text-blue-600 border-gray-300 rounded cursor-pointer focus:ring-blue-500"
                    checked={allFilteredSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th className="px-4 py-3 font-bold text-gray-900">Level</th>
                <th className="px-4 py-3 pr-6 font-bold text-right text-gray-900">
                  Assigned Groups
                </th>
              </tr>
            </thead>
            <tbody className="text-xs text-gray-700 divide-y divide-gray-50">
              {filteredLevels.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-10 font-medium text-center text-gray-400"
                  >
                    No approval records matched your criteria.
                  </td>
                </tr>
              ) : (
                filteredLevels.map((level) => {
                  const isChecked = selectedIds.includes(level.id);
                  const levelTypeDisplay = getLevelTypeDisplay(level.levelType);
                  const groupNames = (level.approvalGroups || []).map(
                    (g) => g.name,
                  );

                  return (
                    <tr
                      key={level.id}
                      onClick={() => handleToggleLevelSelection(level.id)}
                      className={`hover:bg-gray-50/50 transition-colors cursor-pointer ${
                        isChecked ? "bg-gray-50/30" : ""
                      }`}
                    >
                      <td
                        className="py-3.5 px-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleLevelSelection(level.id)}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded cursor-pointer focus:ring-blue-500"
                        />
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-800">
                        {levelTypeDisplay}
                      </td>
                      <td className="py-3.5 px-4 text-right pr-6">
                        <div className="flex flex-wrap gap-1.5 justify-end">
                          {groupNames.length === 0 ? (
                            <span className="text-gray-400">—</span>
                          ) : (
                            groupNames.map((group, index) => (
                              <span
                                key={index}
                                className="inline-flex px-2 py-0.5 bg-gray-100 text-gray-600 font-medium rounded-md text-[11px] border border-gray-200/40"
                              >
                                {group}
                              </span>
                            ))
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
