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
  /** Reporting field name (current) */
  approvalLevelType?: string | number;
  /** Legacy / alternate names */
  levelType?: string | number;
  name?: string;
  levelName?: string;
  level?: string | number;
  approvalGroups?: ApprovalGroup[];
  status?: string;
  organizationId?: string;
  createdAt?: string;
  updatedAt?: string;
  isDeleted?: boolean;
}

const BASE_URL = (
  process.env.NEXT_PUBLIC_REPORTING_API_BASE_URL ||
  process.env.NEXT_PUBLIC_MIDDLEWARE_API_BASE_URL ||
  ""
).replace(/\/+$/, "");

const LEVEL_ENUM_LABELS: Record<string, string> = {
  ONE_LEVEL: "Level One",
  TWO_LEVEL: "Level Two",
  THREE_LEVEL: "Level Three",
  FOUR_LEVEL: "Level Four",
  FIVE_LEVEL: "Level Five",
  SIX_LEVEL: "Level Six",
  LEVEL_ONE: "Level One",
  LEVEL_TWO: "Level Two",
  LEVEL_THREE: "Level Three",
  LEVEL_FOUR: "Level Four",
  LEVEL_FIVE: "Level Five",
  LEVEL_SIX: "Level Six",
};

const LEVEL_NUMBER_LABELS: Record<number, string> = {
  1: "Level One",
  2: "Level Two",
  3: "Level Three",
  4: "Level Four",
  5: "Level Five",
  6: "Level Six",
};

function humanizeToken(raw: string): string {
  return raw
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function formatLevelToken(raw: string | number | null | undefined): string {
  if (raw == null) return "Unnamed level";

  if (typeof raw === "number") {
    return LEVEL_NUMBER_LABELS[raw] || `Level ${raw}`;
  }

  const key = String(raw).trim().toUpperCase();
  if (!key || key === "UNDEFINED" || key === "NULL") {
    return "Unnamed level";
  }

  if (LEVEL_ENUM_LABELS[key]) return LEVEL_ENUM_LABELS[key];

  const asNum = Number(key);
  if (!Number.isNaN(asNum) && LEVEL_NUMBER_LABELS[asNum]) {
    return LEVEL_NUMBER_LABELS[asNum];
  }

  return humanizeToken(String(raw));
}

/** Prefer approvalLevelType from reporting API */
function getLevelTypeDisplay(
  level: ApprovalLevel | string | number | null | undefined,
): string {
  if (level == null) return "Unnamed level";

  if (typeof level === "string" || typeof level === "number") {
    return formatLevelToken(level);
  }

  const raw =
    level.approvalLevelType ??
    level.levelType ??
    level.name ??
    level.levelName ??
    level.level;

  return formatLevelToken(raw);
}

const getApprovalLevels = async ({
  organizationId,
}: {
  organizationId?: string;
}): Promise<{ success: boolean; data: ApprovalLevel[] }> => {
  try {
    if (!BASE_URL) {
      return { success: false, data: [] };
    }

    const token = Cookies.get("accessToken");
    const allLevels: ApprovalLevel[] = [];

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
        skipCurrentDayFilter: true,
      });

      let pageItems: ApprovalLevel[] = [];
      if (response?.data?.items && Array.isArray(response.data.items)) {
        pageItems = response.data.items;
      } else if (
        response?.data?.approvalLevels &&
        Array.isArray(response.data.approvalLevels)
      ) {
        pageItems = response.data.approvalLevels;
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
    const levelTypeDisplay = getLevelTypeDisplay(level);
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
      <div className="flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
        <div className="rounded-lg border border-gray-100 bg-white p-2 text-blue-600 shadow-sm">
          <Layers size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Approval Level</h2>
          <p className="mt-0.5 text-xs text-gray-500">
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
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-2xs outline-none transition-all focus:border-gray-400"
          disabled={loadingLevels}
        />
        {loadingLevels && (
          <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-gray-400" />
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
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-700 shadow-2xs"
              >
                {getLevelTypeDisplay(levelItem)}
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

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xs">
        {loadingLevels ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            <span className="ml-2 text-sm text-gray-400">
              Loading approval levels...
            </span>
          </div>
        ) : approvalLevels.length === 0 ? (
          <div className="py-10 text-center font-medium text-gray-400">
            No approval records available.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    className="cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    checked={allFilteredSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th className="px-4 py-3 font-bold text-gray-900">Level</th>
                <th className="px-4 py-3 pr-6 text-right font-bold text-gray-900">
                  Assigned Groups
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
              {filteredLevels.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="py-10 text-center font-medium text-gray-400"
                  >
                    No approval records matched your criteria.
                  </td>
                </tr>
              ) : (
                filteredLevels.map((level) => {
                  const isChecked = selectedIds.includes(level.id);
                  const levelTypeDisplay = getLevelTypeDisplay(level);
                  const groupNames = (level.approvalGroups || []).map(
                    (g) => g.name,
                  );

                  return (
                    <tr
                      key={level.id}
                      onClick={() => handleToggleLevelSelection(level.id)}
                      className={`cursor-pointer transition-colors hover:bg-gray-50/50 ${
                        isChecked ? "bg-gray-50/30" : ""
                      }`}
                    >
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleLevelSelection(level.id)}
                          className="h-4 w-4 cursor-pointer rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-gray-800">
                        {levelTypeDisplay}
                      </td>
                      <td className="px-4 py-3.5 pr-6 text-right">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {groupNames.length === 0 ? (
                            <span className="text-gray-400">—</span>
                          ) : (
                            groupNames.map((group, index) => (
                              <span
                                key={index}
                                className="inline-flex rounded-md border border-gray-200/40 bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600"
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