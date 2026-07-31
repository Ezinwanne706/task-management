"use client";

import React, { useState } from "react";
import { Layers, Search, X } from "lucide-react";

interface StepProps {
  data: any; 
  updateFields: (fields: any) => void;
}

export default function ApproversSection({ data, updateFields }: StepProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const approvalLevelsDirectory = [
    { id: "lvl-1", levelType: "Level One", groupNames: ["Compliance"] }, 
    { id: "lvl-2", levelType: "Level Two", groupNames: ["Product", "Risk Management"] },
    { id: "lvl-4", levelType: "Level Four", groupNames: ["IT Innovation", "Core Infrastructure", "Security Ops", "Database Admin"] },
    { id: "lvl-5", levelType: "Level Five", groupNames: ["Marketing", "Growth", "Brand Strategy", "PR", "Content Lifecycle"] },
    { id: "lvl-6", levelType: "Level Six", groupNames: ["Product", "Engineering", "Design", "QA", "DevOps", "Data Science"] },
  ];

  const selectedIds: string[] = data?.selectedLevelIds || [];

  const handleToggleLevelSelection = (levelId: string) => {
    const exists = selectedIds.includes(levelId);
    const updated = exists
      ? selectedIds.filter((id) => id !== levelId)
      : [...selectedIds, levelId];
    
    updateFields({ selectedLevelIds: updated });
  };

  const filteredLevels = approvalLevelsDirectory.filter((level) =>
    level.levelType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    level.groupNames.some(group => group.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* 1. Header Banner Panel */}
      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex items-start gap-3">
        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100 text-blue-600">
          <Layers size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Approval Level</h2>
          <p className="text-xs text-gray-500 mt-0.5">Select your specific workflow tier for change request authorization</p>
        </div>
      </div>

      {/* 2. Interactive Search Box */}
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 text-gray-400" size={16} />
        <input
          type="text"
          placeholder="Find a level or group..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-gray-400 transition-all shadow-2xs"
        />
      </div>

      {/* 3. Selected Level Chips Container */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 p-1">
          {selectedIds.map((id) => {
            const levelItem = approvalLevelsDirectory.find((item) => item.id === id);
            if (!levelItem) return null;
            return (
              <span 
                key={id} 
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-50 border border-gray-200 text-gray-700 rounded-full text-xs font-medium shadow-2xs"
              >
                {levelItem.levelType.toLowerCase()}
                <button 
                  type="button" 
                  onClick={() => handleToggleLevelSelection(id)} 
                  className="text-gray-400 hover:text-red-500 transition-colors flex items-center"
                >
                  <X size={12} />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* 4. Level Table Matrix Selector Layout */}
      <div className="border border-gray-100 rounded-xl overflow-hidden shadow-xs bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-bold text-gray-500 tracking-wider uppercase">
              <th className="py-3 px-4 w-10">
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                  checked={filteredLevels.length > 0 && filteredLevels.every(lvl => selectedIds.includes(lvl.id))}
                  onChange={(e) => {
                    if (e.target.checked) {
                      const allVisibleIds = filteredLevels.map(lvl => lvl.id);
                      updateFields({ selectedLevelIds: Array.from(new Set([...selectedIds, ...allVisibleIds])) });
                    } else {
                      const visibleIds = filteredLevels.map(lvl => lvl.id);
                      updateFields({ selectedLevelIds: selectedIds.filter(id => !visibleIds.includes(id)) });
                    }
                  }}
                />
              </th>
              <th className="py-3 px-4 font-bold text-gray-900">Level</th>
              <th className="py-3 px-4 text-right pr-6 font-bold text-gray-900">Assigned Groups</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
            {filteredLevels.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-10 text-center text-gray-400 font-medium">
                  No approval records matched your criteria.
                </td>
              </tr>
            ) : (
              filteredLevels.map((level) => {
                const isChecked = selectedIds.includes(level.id);

                return (
                  <tr 
                    key={level.id} 
                    onClick={() => handleToggleLevelSelection(level.id)}
                    className={`hover:bg-gray-50/50 transition-colors cursor-pointer ${
                      isChecked ? "bg-gray-50/30" : ""
                    }`}
                  >
                    {/* Checkbox Column */}
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleLevelSelection(level.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                      />
                    </td>
                    
                    {/* Level Column Label */}
                    <td className="py-3.5 px-4 font-semibold text-gray-800">
                      {level.levelType}
                    </td>
                    
                    {/* Groups badge grid alignment wrapper */}
                    <td className="py-3.5 px-4 text-right pr-6">
                      <div className="flex flex-wrap gap-1.5 justify-end">
                        {level.groupNames.map((group, index) => (
                          <span 
                            key={index}
                            className="inline-flex px-2 py-0.5 bg-gray-100 text-gray-600 font-medium rounded-md text-[11px] border border-gray-200/40"
                          >
                            {group}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}