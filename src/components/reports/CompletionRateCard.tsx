"use client";
import React from 'react';

export const CompletionRateCard = () => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm h-full flex flex-col justify-between">
      <div>
        <h3 className="text-[14px] font-medium text-gray-500">Completion Rate</h3>
        <span className="text-2xl font-bold text-gray-900">86%</span>
      </div>
      
      <div className="flex items-center justify-between gap-4 mt-6">
        <div className="relative w-28 h-28 md:w-36 md:h-36 flex-shrink-0">
          <svg className="w-full h-full" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-gray-100" strokeWidth="4" />
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-green-500" strokeWidth="4" 
              strokeDasharray="65 100" strokeLinecap="round" transform="rotate(-90 18 18)" />
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-gray-500" strokeWidth="4" 
              strokeDasharray="15 100" strokeDashoffset="-65" transform="rotate(-90 18 18)" />
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-red-500" strokeWidth="4" 
              strokeDasharray="10 100" strokeDashoffset="-80" transform="rotate(-90 18 18)" />
          </svg>
        </div>

        <div className="flex flex-col gap-3 min-w-[120px]">
          <div className="text-[10px] font-bold text-blue-600 text-right mb-1 uppercase tracking-wider">Tasks</div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-1 rounded-full bg-green-500" />
              <span className="text-[11px] font-medium text-gray-500">Before deadline</span>
            </div>
            <span className="text-[11px] font-bold text-gray-700">24</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-1 rounded-full bg-gray-500" />
              <span className="text-[11px] font-medium text-gray-500">On deadline</span>
            </div>
            <span className="text-[11px] font-bold text-gray-700">8</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-1 rounded-full bg-red-500" />
              <span className="text-[11px] font-medium text-gray-500">After deadline</span>
            </div>
            <span className="text-[11px] font-bold text-gray-700">3</span>
          </div>
        </div>
      </div>
    </div>
  );
};