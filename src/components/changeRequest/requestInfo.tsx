"use client";

import React from "react";
import { FileText, Plus } from "lucide-react";

interface StepProps {
  data: any;
  updateFields: (fields: any) => void;
}

export default function RequestInfoSection({ data, updateFields }: StepProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 flex items-start gap-3 mb-6">
        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100 text-gray-400">
          <FileText size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Request Information</h2>
          <p className="text-xs text-gray-500 mt-0.5">Fill in the basic details that describe the project change. You can always update later</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">Project Name</label>
          <select
            className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-50"
            value={data.projectName}
            onChange={(e) => updateFields({ projectName: e.target.value })}
          >
            <option value="">e.g. Marketing Website Version 2</option>
            <option value="Portal v1">Portal Integration v1</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">Type of Change</label>
          <input
            type="text"
            placeholder="e.g. Process, Infrastructure, Supplier, etc"
            className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
            value={data.typeOfChange}
            onChange={(e) => updateFields({ typeOfChange: e.target.value })}
          />
        </div>
      </div>

      {[
        { label: "Description of Present Situation that Needs Change", key: "presentSituation", max: 400 },
        { label: "Justification of Change", key: "justification", max: 400 },
      ].map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">{field.label}</label>
          <textarea
            placeholder="Add a note..."
            maxLength={field.max}
            rows={3}
            className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 resize-none"
            value={data[field.key]}
            onChange={(e) => updateFields({ [field.key]: e.target.value })}
          />
          <div className="text-right text-[10px] text-gray-400 font-medium">
            {data[field.key]?.length || 0}/{field.max}
          </div>
        </div>
      ))}

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">System or Information Asset to Change</label>
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Identify all software, hardware, information, process, database, etc that may require change."
            className="w-full p-3 pr-10 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500"
            value={data.informationAsset}
            onChange={(e) => updateFields({ informationAsset: e.target.value })}
          />
          <button type="button" className="absolute right-3 text-gray-400 hover:text-gray-900">
            <Plus size={16} />
          </button>
        </div>
      </div>

      {[
        { label: "Details of new Change(s) required", key: "newChangesRequired", max: 400 },
        { label: "Benefits of Change", key: "benefitsOfChange", max: 400 },
      ].map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">{field.label}</label>
          <textarea
            placeholder="Add a note..."
            maxLength={field.max}
            rows={3}
            className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-blue-500 resize-none"
            value={data[field.key]}
            onChange={(e) => updateFields({ [field.key]: e.target.value })}
          />
          <div className="text-right text-[10px] text-gray-400 font-medium">
            {data[field.key]?.length || 0}/{field.max}
          </div>
        </div>
      ))}
    </div>
  );
}