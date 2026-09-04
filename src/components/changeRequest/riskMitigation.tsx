// "use client";

// import React, { useState, useEffect } from "react";
// import { FileText, Flag, Plus, ChevronDown, X } from "lucide-react";

// interface StepProps {
//   data: any;
//   updateFields: (fields: any) => void;
//   errors?: Record<string, string>;
// }

// export default function RiskMitigationSection({
//   data,
//   updateFields,
//   errors = {},
// }: StepProps) {
//   const dropdownStyle =
//     "w-full p-2.5 pl-8 pr-8 bg-white border border-gray-200 rounded-xl text-xs font-bold outline-none flex items-center justify-between appearance-none cursor-pointer focus:border-gray-400 transition-colors";
//   const getPriorityColor = (value: string) => {
//     switch (value?.toUpperCase()) {
//       case "HIGH":
//         return "text-red-600";
//       case "MEDIUM":
//         return "text-amber-500";
//       case "LOW":
//       default:
//         return "text-green-700";
//     }
//   };

//   const getFlagHexColor = (value: string) => {
//     switch (value?.toUpperCase()) {
//       case "HIGH":
//         return "#DC2626";
//       case "MEDIUM":
//         return "#F59E0B";
//       case "LOW":
//       default:
//         return "#15803D";
//     }
//   };

//   // State for multiple risks
//   const [riskEntries, setRiskEntries] = useState<any[]>(
//     data?.riskEntries || [],
//   );
//   const [currentRisk, setCurrentRisk] = useState({
//     potentialRisk: "",
//     impact: "",
//     likelihoodOfRisk: "LOW",
//     impactValue: "LOW",
//     riskValue: "LOW",
//     mitigation: "",
//   });

//   // Sync with parent data
//   useEffect(() => {
//     if (data?.riskEntries) {
//       setRiskEntries(data.riskEntries);
//     }
//   }, [data?.riskEntries]);

//   // Update current risk fields
//   const updateCurrentRisk = (field: string, value: string) => {
//     setCurrentRisk((prev) => ({ ...prev, [field]: value }));
//   };

//   // Add a new risk entry
//   const addRiskEntry = () => {
//     // Validate required fields
//     if (
//       !currentRisk.potentialRisk.trim() ||
//       !currentRisk.impact.trim() ||
//       !currentRisk.mitigation.trim()
//     ) {
//       // Set validation errors
//       const newErrors: any = {};
//       if (!currentRisk.potentialRisk.trim())
//         newErrors.potentialRisk = "Potential risk is required";
//       if (!currentRisk.impact.trim()) newErrors.impact = "Impact is required";
//       if (!currentRisk.mitigation.trim())
//         newErrors.mitigation = "Mitigation is required";
//       updateFields({ riskErrors: newErrors });
//       return;
//     }

//     // Add current risk to the list
//     const newEntry = {
//       id: `risk-${Date.now()}`,
//       ...currentRisk,
//     };

//     const updatedEntries = [...riskEntries, newEntry];
//     setRiskEntries(updatedEntries);
//     updateFields({
//       riskEntries: updatedEntries,
//       // Also update the single fields for backward compatibility
//       potentialRisk: currentRisk.potentialRisk,
//       impact: currentRisk.impact,
//       likelihoodOfRisk: currentRisk.likelihoodOfRisk,
//       impactValue: currentRisk.impactValue,
//       riskValue: currentRisk.riskValue,
//       mitigation: currentRisk.mitigation,
//     });

//     // Reset current risk form
//     setCurrentRisk({
//       potentialRisk: "",
//       impact: "",
//       likelihoodOfRisk: "LOW",
//       impactValue: "LOW",
//       riskValue: "LOW",
//       mitigation: "",
//     });

//     // Clear any errors
//     updateFields({ riskErrors: {} });
//   };

//   // Remove a risk entry
//   const removeRiskEntry = (id: string) => {
//     const updatedEntries = riskEntries.filter((entry) => entry.id !== id);
//     setRiskEntries(updatedEntries);
//     updateFields({ riskEntries: updatedEntries });

//     // If no entries left, clear the single fields too
//     if (updatedEntries.length === 0) {
//       updateFields({
//         potentialRisk: "",
//         impact: "",
//         likelihoodOfRisk: "LOW",
//         impactValue: "LOW",
//         riskValue: "LOW",
//         mitigation: "",
//       });
//     }
//   };

//   // Use the first risk entry for the main form fields, or fallback to data
//   const mainRisk = riskEntries.length > 0 ? riskEntries[0] : null;

//   return (
//     <div className="space-y-6 duration-200 animate-in fade-in">
//       <div className="flex items-start gap-3 p-4 mb-6 border border-gray-100 bg-gray-50 rounded-2xl">
//         <div className="p-2 text-gray-400 bg-white border border-gray-100 rounded-lg shadow-sm">
//           <FileText size={20} />
//         </div>
//         <div>
//           <h2 className="text-base font-bold text-gray-900">
//             Risk & Mitigation
//           </h2>
//           <p className="text-xs text-gray-500 mt-0.5">
//             Fill in the basic details that describe the project change. You can
//             always update later
//           </p>
//         </div>
//       </div>

//       {/* Display existing risk entries */}
//       {riskEntries.length > 0 && (
//         <div className="space-y-3">
//           {riskEntries.map((entry, index) => (
//             <div
//               key={entry.id}
//               className="p-4 border border-gray-200 rounded-xl bg-gray-50/50"
//             >
//               <div className="flex items-start justify-between">
//                 <div className="flex-1">
//                   <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
//                     <div>
//                       <p className="text-xs font-bold text-gray-500">
//                         Potential Risk #{index + 1}
//                       </p>
//                       <p className="text-sm font-medium text-gray-800">
//                         {entry.potentialRisk}
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs font-bold text-gray-500">Impact</p>
//                       <p className="text-sm font-medium text-gray-800">
//                         {entry.impact}
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs font-bold text-gray-500">
//                         Likelihood
//                       </p>
//                       <p
//                         className={`text-sm font-bold ${getPriorityColor(entry.likelihoodOfRisk)}`}
//                       >
//                         {entry.likelihoodOfRisk}
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs font-bold text-gray-500">
//                         Impact Value
//                       </p>
//                       <p
//                         className={`text-sm font-bold ${getPriorityColor(entry.impactValue)}`}
//                       >
//                         {entry.impactValue}
//                       </p>
//                     </div>
//                     <div>
//                       <p className="text-xs font-bold text-gray-500">
//                         Risk Value
//                       </p>
//                       <p
//                         className={`text-sm font-bold ${getPriorityColor(entry.riskValue)}`}
//                       >
//                         {entry.riskValue}
//                       </p>
//                     </div>
//                     <div className="col-span-3">
//                       <p className="text-xs font-bold text-gray-500">
//                         Mitigation
//                       </p>
//                       <p className="text-sm text-gray-700">
//                         {entry.mitigation}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => removeRiskEntry(entry.id)}
//                   className="p-1 text-gray-400 transition-colors hover:text-red-500"
//                 >
//                   <X size={16} />
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Current risk form */}
//       <div className="space-y-4">
//         <div className="space-y-1.5">
//           <label className="text-xs font-bold text-gray-700">
//             Potential Risk <span className="text-red-500">*</span>
//           </label>
//           <input
//             type="text"
//             placeholder="e.g. Marketing Website Version 2"
//             className={`w-full p-3 bg-white border ${errors.potentialRisk ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500`}
//             value={currentRisk.potentialRisk}
//             onChange={(e) => updateCurrentRisk("potentialRisk", e.target.value)}
//           />
//           {errors.potentialRisk && (
//             <p className="text-xs text-red-500">{errors.potentialRisk}</p>
//           )}
//         </div>

//         <div className="space-y-1.5">
//           <label className="text-xs font-bold text-gray-700">
//             Impact <span className="text-red-500">*</span>
//           </label>
//           <input
//             type="text"
//             placeholder="e.g. Marketing Website Version 2"
//             className={`w-full p-3 bg-white border ${errors.impact ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500`}
//             value={currentRisk.impact}
//             onChange={(e) => updateCurrentRisk("impact", e.target.value)}
//           />
//           {errors.impact && (
//             <p className="text-xs text-red-500">{errors.impact}</p>
//           )}
//         </div>

//         <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
//           {[
//             { label: "Likelihood of Risk", key: "likelihoodOfRisk" },
//             { label: "Impact Value", key: "impactValue" },
//             { label: "Risk Value", key: "riskValue" },
//           ].map((item) => {
//             const currentValue =
//               currentRisk[item.key as keyof typeof currentRisk] || "LOW";
//             const flagColor = getFlagHexColor(currentValue);
//             const textColorClass = getPriorityColor(currentValue);

//             return (
//               <div key={item.key} className="space-y-1.5">
//                 <label className="text-xs font-bold text-gray-700">
//                   {item.label}
//                 </label>
//                 <div className="relative flex items-center">
//                   <span className="absolute left-2.5 z-10 pointer-events-none">
//                     <Flag size={14} fill={flagColor} color={flagColor} />
//                   </span>

//                   <select
//                     className={`${dropdownStyle} ${textColorClass}`}
//                     value={currentValue}
//                     onChange={(e) =>
//                       updateCurrentRisk(item.key, e.target.value)
//                     }
//                   >
//                     <option value="LOW" className="font-bold text-green-700">
//                       Low
//                     </option>
//                     <option value="MEDIUM" className="font-bold text-amber-500">
//                       Medium
//                     </option>
//                     <option value="HIGH" className="font-bold text-red-600">
//                       High
//                     </option>
//                   </select>

//                   <span className="absolute right-2.5 z-10 pointer-events-none text-gray-400">
//                     <ChevronDown size={14} strokeWidth={2} />
//                   </span>
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         <div className="space-y-1.5">
//           <label className="text-xs font-bold text-gray-700">
//             Mitigation <span className="text-red-500">*</span>
//           </label>
//           <textarea
//             placeholder="Add a note..."
//             maxLength={400}
//             rows={3}
//             className={`w-full p-3 bg-white border ${errors.mitigation ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500 resize-none`}
//             value={currentRisk.mitigation}
//             onChange={(e) => updateCurrentRisk("mitigation", e.target.value)}
//           />
//           <div className="flex justify-between text-[10px]">
//             <span className="text-red-500">{errors.mitigation}</span>
//             <span className="font-medium text-gray-400">
//               {currentRisk.mitigation?.length || 0}/400
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* Add Another Risk Button */}
//       <div className="flex justify-end">
//         <button
//           type="button"
//           onClick={addRiskEntry}
//           className="inline-flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors"
//         >
//           <Plus size={14} /> Add Another Risk
//         </button>
//       </div>

//       <div className="space-y-1.5">
//         <label className="text-xs font-bold text-gray-700">
//           Change Category <span className="text-red-500">*</span>
//         </label>
//         <div className="relative flex items-center">
//           <span className="absolute left-2.5 z-10 pointer-events-none">
//             <Flag
//               size={14}
//               fill={getFlagHexColor(data.changeCategory || "LOW")}
//               color={getFlagHexColor(data.changeCategory || "LOW")}
//             />
//           </span>

//           <select
//             className={`w-full p-3 pl-8 pr-8 bg-white border ${errors.changeCategory ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-bold outline-none appearance-none cursor-pointer focus:border-gray-400 transition-colors ${getPriorityColor(data.changeCategory || "LOW")}`}
//             value={data.changeCategory || "LOW"}
//             onChange={(e) => updateFields({ changeCategory: e.target.value })}
//           >
//             <option value="LOW" className="text-green-700">
//               Low
//             </option>
//             <option value="MEDIUM" className="text-amber-500">
//               Medium
//             </option>
//             <option value="HIGH" className="text-red-600">
//               High
//             </option>
//           </select>

//           <span className="absolute z-10 text-gray-400 pointer-events-none right-3">
//             <ChevronDown size={14} strokeWidth={2} />
//           </span>
//         </div>
//         {errors.changeCategory && (
//           <p className="text-xs text-red-500">{errors.changeCategory}</p>
//         )}
//       </div>

//       <div className="space-y-1.5">
//         <label className="text-xs font-bold text-gray-700">
//           Benefits of Change
//         </label>
//         <textarea
//           placeholder="Add a note..."
//           rows={3}
//           className="w-full p-3 text-sm bg-white border border-gray-200 outline-none resize-none rounded-xl focus:border-blue-500"
//           value={data.riskBenefitsNotes || ""}
//           onChange={(e) => updateFields({ riskBenefitsNotes: e.target.value })}
//         />
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Flag,
  Plus,
  ChevronDown,
  X,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";

interface StepProps {
  data: any;
  updateFields: (fields: any) => void;
  errors?: Record<string, string>;
}

export default function RiskMitigationSection({
  data,
  updateFields,
  errors = {},
}: StepProps) {
  const dropdownStyle =
    "w-full p-2.5 pl-8 pr-8 bg-white border border-gray-200 rounded-xl text-xs font-bold outline-none flex items-center justify-between appearance-none cursor-pointer focus:border-gray-400 transition-colors";
  const getPriorityColor = (value: string) => {
    switch (value?.toUpperCase()) {
      case "HIGH":
        return "text-red-600";
      case "MEDIUM":
        return "text-amber-500";
      case "LOW":
      default:
        return "text-green-700";
    }
  };

  const getFlagHexColor = (value: string) => {
    switch (value?.toUpperCase()) {
      case "HIGH":
        return "#DC2626";
      case "MEDIUM":
        return "#F59E0B";
      case "LOW":
      default:
        return "#15803D";
    }
  };

  // State for multiple risks
  const [riskEntries, setRiskEntries] = useState<any[]>(
    data?.riskEntries || [],
  );
  const [isMultipleMode, setIsMultipleMode] = useState(
    data?.riskEntries?.length > 1 || false,
  );

  const [currentRisk, setCurrentRisk] = useState({
    potentialRisk: "",
    impact: "",
    likelihoodOfRisk: "LOW",
    impactValue: "LOW",
    riskValue: "LOW",
    mitigation: "",
  });

  // Sync with parent data
  useEffect(() => {
    if (data?.riskEntries) {
      setRiskEntries(data.riskEntries);
    }
  }, [data?.riskEntries]);

  // Update current risk fields
  const updateCurrentRisk = (field: string, value: string) => {
    setCurrentRisk((prev) => ({ ...prev, [field]: value }));
  };

  // Add a new risk entry
  const addRiskEntry = () => {
    // Validate required fields
    if (
      !currentRisk.potentialRisk.trim() ||
      !currentRisk.impact.trim() ||
      !currentRisk.mitigation.trim()
    ) {
      const newErrors: any = {};
      if (!currentRisk.potentialRisk.trim())
        newErrors.potentialRisk = "Potential risk is required";
      if (!currentRisk.impact.trim()) newErrors.impact = "Impact is required";
      if (!currentRisk.mitigation.trim())
        newErrors.mitigation = "Mitigation is required";
      updateFields({ riskErrors: newErrors });
      return;
    }

    const newEntry = {
      id: `risk-${Date.now()}`,
      ...currentRisk,
    };

    const updatedEntries = [...riskEntries, newEntry];
    setRiskEntries(updatedEntries);
    updateFields({
      riskEntries: updatedEntries,
      potentialRisk: currentRisk.potentialRisk,
      impact: currentRisk.impact,
      likelihoodOfRisk: currentRisk.likelihoodOfRisk,
      impactValue: currentRisk.impactValue,
      riskValue: currentRisk.riskValue,
      mitigation: currentRisk.mitigation,
    });

    setCurrentRisk({
      potentialRisk: "",
      impact: "",
      likelihoodOfRisk: "LOW",
      impactValue: "LOW",
      riskValue: "LOW",
      mitigation: "",
    });

    updateFields({ riskErrors: {} });
    setIsMultipleMode(true);
  };

  // Remove a risk entry
  const removeRiskEntry = (id: string) => {
    const updatedEntries = riskEntries.filter((entry) => entry.id !== id);
    setRiskEntries(updatedEntries);
    updateFields({ riskEntries: updatedEntries });

    if (updatedEntries.length === 0) {
      updateFields({
        potentialRisk: "",
        impact: "",
        likelihoodOfRisk: "LOW",
        impactValue: "LOW",
        riskValue: "LOW",
        mitigation: "",
      });
      setIsMultipleMode(false);
    }
  };

  // Toggle between single and multiple mode
  const toggleMode = () => {
    if (isMultipleMode && riskEntries.length > 1) {
      // Show confirmation before switching to single mode (will lose extra risks)
      if (
        !confirm(
          "Switching to single mode will keep only the first risk. Continue?",
        )
      ) {
        return;
      }
      // Keep only the first risk
      const firstRisk = riskEntries[0];
      if (firstRisk) {
        setRiskEntries([firstRisk]);
        updateFields({
          riskEntries: [firstRisk],
          potentialRisk: firstRisk.potentialRisk,
          impact: firstRisk.impact,
          likelihoodOfRisk: firstRisk.likelihoodOfRisk,
          impactValue: firstRisk.impactValue,
          riskValue: firstRisk.riskValue,
          mitigation: firstRisk.mitigation,
        });
      }
    }
    setIsMultipleMode(!isMultipleMode);
  };

  // Update single risk fields (for single mode)
  const updateSingleRisk = (field: string, value: any) => {
    updateFields({ [field]: value });

    // Also update the first risk entry if it exists
    if (riskEntries.length > 0) {
      const updatedEntries = riskEntries.map((entry, index) => {
        if (index === 0) {
          return { ...entry, [field]: value };
        }
        return entry;
      });
      setRiskEntries(updatedEntries);
      updateFields({ riskEntries: updatedEntries });
    }
  };

  // Get current values based on mode
  const getFieldValue = (field: string) => {
    if (isMultipleMode && riskEntries.length > 0) {
      return riskEntries[0]?.[field] || "";
    }
    return data[field] || "";
  };

  return (
    <div className="space-y-6 duration-200 animate-in fade-in">
      <div className="flex items-start gap-3 p-4 mb-6 border border-gray-100 bg-gray-50 rounded-2xl">
        <div className="p-2 text-gray-400 bg-white border border-gray-100 rounded-lg shadow-sm">
          <FileText size={20} />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Risk & Mitigation
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Fill in the basic details that describe the project change. You
                can always update later
              </p>
            </div>

            {/* Toggle Switch */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Single</span>
              <button
                type="button"
                onClick={toggleMode}
                className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                style={{
                  backgroundColor: isMultipleMode ? "#3B82F6" : "#D1D5DB",
                }}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isMultipleMode ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
              <span className="text-xs text-gray-500">Multiple</span>
              <span className="text-xs text-gray-400 ml-1">
                ({riskEntries.length} risk{riskEntries.length !== 1 ? "s" : ""})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Display existing risk entries (only in multiple mode) */}
      {isMultipleMode && riskEntries.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-gray-600">
              Added Risks ({riskEntries.length})
            </p>
          </div>
          {riskEntries.map((entry, index) => (
            <div
              key={entry.id}
              className="p-4 border border-gray-200 rounded-xl bg-gray-50/50"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div>
                      <p className="text-xs font-bold text-gray-500">
                        Risk #{index + 1}
                      </p>
                      <p className="text-sm font-medium text-gray-800">
                        {entry.potentialRisk}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-500">Impact</p>
                      <p className="text-sm font-medium text-gray-800">
                        {entry.impact}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-500">
                        Risk Value
                      </p>
                      <p
                        className={`text-sm font-bold ${getPriorityColor(entry.riskValue)}`}
                      >
                        {entry.riskValue}
                      </p>
                    </div>
                    <div className="col-span-3">
                      <p className="text-xs font-bold text-gray-500">
                        Mitigation
                      </p>
                      <p className="text-sm text-gray-700">
                        {entry.mitigation}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeRiskEntry(entry.id)}
                  className="p-1 text-gray-400 transition-colors hover:text-red-500"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Single Risk Form OR Add Risk Form */}
      {!isMultipleMode ? (
        // Single Mode - Direct form fields
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">
              Potential Risk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Marketing Website Version 2"
              className={`w-full p-3 bg-white border ${errors.potentialRisk ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500`}
              value={data.potentialRisk || ""}
              onChange={(e) =>
                updateSingleRisk("potentialRisk", e.target.value)
              }
            />
            {errors.potentialRisk && (
              <p className="text-xs text-red-500">{errors.potentialRisk}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">
              Impact <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Marketing Website Version 2"
              className={`w-full p-3 bg-white border ${errors.impact ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500`}
              value={data.impact || ""}
              onChange={(e) => updateSingleRisk("impact", e.target.value)}
            />
            {errors.impact && (
              <p className="text-xs text-red-500">{errors.impact}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { label: "Likelihood of Risk", key: "likelihoodOfRisk" },
              { label: "Impact Value", key: "impactValue" },
              { label: "Risk Value", key: "riskValue" },
            ].map((item) => {
              const currentValue = data[item.key] || "LOW";
              const flagColor = getFlagHexColor(currentValue);
              const textColorClass = getPriorityColor(currentValue);

              return (
                <div key={item.key} className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">
                    {item.label}
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 z-10 pointer-events-none">
                      <Flag size={14} fill={flagColor} color={flagColor} />
                    </span>

                    <select
                      className={`${dropdownStyle} ${textColorClass}`}
                      value={currentValue}
                      onChange={(e) =>
                        updateSingleRisk(item.key, e.target.value)
                      }
                    >
                      <option value="LOW" className="font-bold text-green-700">
                        Low
                      </option>
                      <option
                        value="MEDIUM"
                        className="font-bold text-amber-500"
                      >
                        Medium
                      </option>
                      <option value="HIGH" className="font-bold text-red-600">
                        High
                      </option>
                    </select>

                    <span className="absolute right-2.5 z-10 pointer-events-none text-gray-400">
                      <ChevronDown size={14} strokeWidth={2} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">
              Mitigation <span className="text-red-500">*</span>
            </label>
            <textarea
              placeholder="Add a note..."
              maxLength={400}
              rows={3}
              className={`w-full p-3 bg-white border ${errors.mitigation ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500 resize-none`}
              value={data.mitigation || ""}
              onChange={(e) => updateSingleRisk("mitigation", e.target.value)}
            />
            <div className="flex justify-between text-[10px]">
              <span className="text-red-500">{errors.mitigation}</span>
              <span className="font-medium text-gray-400">
                {data.mitigation?.length || 0}/400
              </span>
            </div>
          </div>

          {/* Add Another Risk button in single mode */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                // Switch to multiple mode with current data
                if (data.potentialRisk && data.impact && data.mitigation) {
                  const newEntry = {
                    id: `risk-${Date.now()}`,
                    potentialRisk: data.potentialRisk,
                    impact: data.impact,
                    likelihoodOfRisk: data.likelihoodOfRisk || "LOW",
                    impactValue: data.impactValue || "LOW",
                    riskValue: data.riskValue || "LOW",
                    mitigation: data.mitigation,
                  };
                  setRiskEntries([newEntry]);
                  updateFields({ riskEntries: [newEntry] });
                  setIsMultipleMode(true);

                  // Clear single fields
                  updateFields({
                    potentialRisk: "",
                    impact: "",
                    likelihoodOfRisk: "LOW",
                    impactValue: "LOW",
                    riskValue: "LOW",
                    mitigation: "",
                  });
                } else {
                  // Show error if fields are empty
                  const newErrors: any = {};
                  if (!data.potentialRisk)
                    newErrors.potentialRisk = "Potential risk is required";
                  if (!data.impact) newErrors.impact = "Impact is required";
                  if (!data.mitigation)
                    newErrors.mitigation = "Mitigation is required";
                  updateFields({ riskErrors: newErrors });
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors"
            >
              <Plus size={14} /> Add Another Risk
            </button>
          </div>
        </div>
      ) : (
        // Multiple Mode - Add new risk form
        <div className="p-4 border border-gray-200 rounded-xl bg-gray-50/30">
          <p className="text-xs font-bold text-gray-600 mb-3">Add New Risk</p>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">
                Potential Risk <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Marketing Website Version 2"
                className={`w-full p-3 bg-white border ${errors.potentialRisk ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500`}
                value={currentRisk.potentialRisk}
                onChange={(e) =>
                  updateCurrentRisk("potentialRisk", e.target.value)
                }
              />
              {errors.potentialRisk && (
                <p className="text-xs text-red-500">{errors.potentialRisk}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">
                Impact <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Marketing Website Version 2"
                className={`w-full p-3 bg-white border ${errors.impact ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500`}
                value={currentRisk.impact}
                onChange={(e) => updateCurrentRisk("impact", e.target.value)}
              />
              {errors.impact && (
                <p className="text-xs text-red-500">{errors.impact}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { label: "Likelihood of Risk", key: "likelihoodOfRisk" },
                { label: "Impact Value", key: "impactValue" },
                { label: "Risk Value", key: "riskValue" },
              ].map((item) => {
                const currentValue =
                  currentRisk[item.key as keyof typeof currentRisk] || "LOW";
                const flagColor = getFlagHexColor(currentValue);
                const textColorClass = getPriorityColor(currentValue);

                return (
                  <div key={item.key} className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">
                      {item.label}
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-2.5 z-10 pointer-events-none">
                        <Flag size={14} fill={flagColor} color={flagColor} />
                      </span>

                      <select
                        className={`${dropdownStyle} ${textColorClass}`}
                        value={currentValue}
                        onChange={(e) =>
                          updateCurrentRisk(item.key, e.target.value)
                        }
                      >
                        <option
                          value="LOW"
                          className="font-bold text-green-700"
                        >
                          Low
                        </option>
                        <option
                          value="MEDIUM"
                          className="font-bold text-amber-500"
                        >
                          Medium
                        </option>
                        <option value="HIGH" className="font-bold text-red-600">
                          High
                        </option>
                      </select>

                      <span className="absolute right-2.5 z-10 pointer-events-none text-gray-400">
                        <ChevronDown size={14} strokeWidth={2} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">
                Mitigation <span className="text-red-500">*</span>
              </label>
              <textarea
                placeholder="Add a note..."
                maxLength={400}
                rows={3}
                className={`w-full p-3 bg-white border ${errors.mitigation ? "border-red-500" : "border-gray-200"} rounded-xl text-sm outline-none focus:border-blue-500 resize-none`}
                value={currentRisk.mitigation}
                onChange={(e) =>
                  updateCurrentRisk("mitigation", e.target.value)
                }
              />
              <div className="flex justify-between text-[10px]">
                <span className="text-red-500">{errors.mitigation}</span>
                <span className="font-medium text-gray-400">
                  {currentRisk.mitigation?.length || 0}/400
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={addRiskEntry}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#1D2939] text-white text-xs font-bold rounded-xl hover:bg-black transition-colors"
              >
                <Plus size={14} /> Add Risk to List
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Change Category - Common for both modes */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">
          Change Category <span className="text-red-500">*</span>
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-2.5 z-10 pointer-events-none">
            <Flag
              size={14}
              fill={getFlagHexColor(data.changeCategory || "LOW")}
              color={getFlagHexColor(data.changeCategory || "LOW")}
            />
          </span>

          <select
            className={`w-full p-3 pl-8 pr-8 bg-white border ${errors.changeCategory ? "border-red-500" : "border-gray-200"} rounded-xl text-sm font-bold outline-none appearance-none cursor-pointer focus:border-gray-400 transition-colors ${getPriorityColor(data.changeCategory || "LOW")}`}
            value={data.changeCategory || "LOW"}
            onChange={(e) => updateFields({ changeCategory: e.target.value })}
          >
            <option value="LOW" className="text-green-700">
              Low
            </option>
            <option value="MEDIUM" className="text-amber-500">
              Medium
            </option>
            <option value="HIGH" className="text-red-600">
              High
            </option>
          </select>

          <span className="absolute z-10 text-gray-400 pointer-events-none right-3">
            <ChevronDown size={14} strokeWidth={2} />
          </span>
        </div>
        {errors.changeCategory && (
          <p className="text-xs text-red-500">{errors.changeCategory}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">
          Benefits of Change
        </label>
        <textarea
          placeholder="Add a note..."
          rows={3}
          className="w-full p-3 text-sm bg-white border border-gray-200 outline-none resize-none rounded-xl focus:border-blue-500"
          value={data.riskBenefitsNotes || ""}
          onChange={(e) => updateFields({ riskBenefitsNotes: e.target.value })}
        />
      </div>
    </div>
  );
}
