"use client";

import React, { useState, useEffect, useRef } from "react";
import { FileText, Loader2, ChevronDown, Search, X } from "lucide-react";
import { getProjectsAction } from "@/actions/projects/getProject";
interface StepProps {
  data: any;
  updateFields: (fields: any) => void;
  errors?: Record<string, string>;
}

interface Project {
  id: string;
  name: string;
  title?: string;
  status?: string;
  [key: string]: any;
}

export default function RequestInfoSection({ data, updateFields, errors = {} }: StepProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      console.log("🔄 Fetching ALL projects...");
      const result = await getProjectsAction({
        currentPage: 1,
        pageSize: 100,
        // Removed status filter to get all projects
      });

      console.log("📦 Projects fetched result:", result);
      console.log("📊 Projects data:", result.data);
      console.log("📈 Number of projects:", result.data?.length);

      if (result.success && result.data && Array.isArray(result.data)) {
        // Map projects to use 'name' or 'title' field
        const mappedProjects = result.data.map((p: any) => ({
          ...p,
          name: p.name || p.title || p.id,
          // Also store the original status for display
          status: p.status || 'UNKNOWN',
        }));
        setProjects(mappedProjects);
        console.log("✅ Projects set successfully:", mappedProjects.length);
        console.log("📋 All projects:", mappedProjects.map(p => ({ id: p.id, name: p.name, status: p.status })));
        
        if (data.projectId) {
          const selected = mappedProjects.find((p: Project) => p.id === data.projectId);
          if (selected) {
            setSearchTerm(selected.name);
          }
        }
      } else {
        console.error("❌ Failed to fetch projects or invalid data format");
        setProjects([]);
      }
    } catch (error) {
      console.error("❌ Error fetching projects:", error);
      setProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  };

  // Filter projects based on search
  const filteredProjects = projects.filter((project) =>
    project.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle project selection
  const handleProjectSelect = (projectId: string) => {
    const selectedProject = projects.find((p) => p.id === projectId);
    if (selectedProject) {
      console.log("✅ Selected project:", selectedProject);
      setSearchTerm(selectedProject.name);
      updateFields({
        projectId: selectedProject.id,
        projectName: selectedProject.name,
      });
      setIsDropdownOpen(false);
      setHighlightedIndex(-1);
    }
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsDropdownOpen(true);
    
    if (value === "") {
      updateFields({
        projectId: "",
        projectName: "",
      });
    }
  };

  // Clear selection
  const clearSelection = () => {
    setSearchTerm("");
    updateFields({
      projectId: "",
      projectName: "",
    });
    setHighlightedIndex(-1);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="space-y-6 duration-200 animate-in fade-in">
      {/* Header */}
      <div className="flex items-start gap-3 p-4 mb-6 border border-gray-100 bg-gray-50 rounded-2xl">
        <div className="p-2 text-gray-400 bg-white border border-gray-100 rounded-lg shadow-sm">
          <FileText size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">Request Information</h2>
          <p className="text-xs text-gray-500 mt-0.5">Fill in the basic details that describe the project change. You can always update later</p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Project Selection - Searchable Dropdown */}
        <div className="space-y-1.5" ref={dropdownRef}>
          <label className="text-xs font-bold text-gray-700">
            Project Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="relative">
              <Search className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
              <input
                ref={inputRef}
                type="text"
                placeholder={loadingProjects ? "Loading projects..." : "Search for a project..."}
                value={searchTerm}
                onChange={handleInputChange}
                onFocus={() => {
                  console.log("🔍 Input focused, opening dropdown");
                  if (projects.length > 0) setIsDropdownOpen(true);
                }}
                onBlur={() => {
                  setTimeout(() => {
                    setIsDropdownOpen(false);
                  }, 200);
                }}
                className={`w-full p-3 pl-9 pr-10 bg-white border ${errors.projectName ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-50`}
                disabled={loadingProjects}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="absolute text-gray-400 -translate-y-1/2 right-9 top-1/2 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
              >
                <ChevronDown size={16} className={`transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Dropdown */}
            {isDropdownOpen && (
              <div className="absolute z-50 w-full mt-1 overflow-y-auto bg-white border border-gray-200 shadow-lg rounded-xl max-h-60">
                {loadingProjects ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                    <span className="ml-2 text-sm text-gray-400">Loading projects...</span>
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="py-4 text-sm text-center text-gray-400">
                    {searchTerm ? "No projects found matching your search." : "No projects available."}
                  </div>
                ) : (
                  filteredProjects.map((project, index) => (
                    <button
                      key={project.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                      }}
                      onClick={() => handleProjectSelect(project.id)}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${
                        highlightedIndex === index ? 'bg-gray-50' : ''
                      } ${data.projectId === project.id ? 'bg-blue-50' : ''}`}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium text-gray-800">{project.name}</span>
                        <span className="text-[10px] text-gray-400">Status: {project.status}</span>
                      </div>
                      {data.projectId === project.id && (
                        <span className="ml-2 text-xs font-medium text-blue-600">✓</span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          {errors.projectName && <p className="text-xs text-red-500">{errors.projectName}</p>}
          {projects.length === 0 && !loadingProjects && (
            <p className="text-xs text-amber-500">No projects found. Please create a project first.</p>
          )}
          <p className="text-xs text-gray-400">Loaded {projects.length} project(s) - Showing {filteredProjects.length} filtered</p>
        </div>

        {/* Type of Change */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">Type of Change <span className="text-red-500">*</span></label>
          <input
            type="text"
            placeholder="e.g. Process, Infrastructure, Supplier, etc"
            className={`w-full p-3 bg-white border ${errors.typeOfChange ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm outline-none focus:border-blue-500`}
            value={data.typeOfChange || ''}
            onChange={(e) => updateFields({ typeOfChange: e.target.value })}
          />
          {errors.typeOfChange && <p className="text-xs text-red-500">{errors.typeOfChange}</p>}
        </div>
      </div>

      {/* Textarea Fields */}
      {[
        { label: "Description of Present Situation that Needs Change", key: "presentSituation", max: 400 },
        { label: "Justification of Change", key: "justification", max: 400 },
      ].map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">{field.label} <span className="text-red-500">*</span></label>
          <textarea
            placeholder="Add a note..."
            maxLength={field.max}
            rows={3}
            className={`w-full p-3 bg-white border ${errors[field.key] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm outline-none focus:border-blue-500 resize-none`}
            value={data[field.key] || ''}
            onChange={(e) => updateFields({ [field.key]: e.target.value })}
          />
          <div className="flex justify-between text-[10px]">
            <span className="text-red-500">{errors[field.key]}</span>
            <span className="font-medium text-gray-400">{data[field.key]?.length || 0}/{field.max}</span>
          </div>
        </div>
      ))}

      {/* System or Information Asset */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">System or Information Asset to Change <span className="text-red-500">*</span></label>
        <input
          type="text"
          placeholder="Identify all software, hardware, information, process, database, etc that may require change."
          className={`w-full p-3 bg-white border ${errors.informationAsset ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm outline-none focus:border-blue-500`}
          value={data.informationAsset || ''}
          onChange={(e) => updateFields({ informationAsset: e.target.value })}
        />
        {errors.informationAsset && <p className="text-xs text-red-500">{errors.informationAsset}</p>}
      </div>

      {/* More Textareas */}
      {[
        { label: "Details of new Change(s) required", key: "newChangesRequired", max: 400 },
        { label: "Benefits of Change", key: "benefitsOfChange", max: 400 },
      ].map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">{field.label} <span className="text-red-500">*</span></label>
          <textarea
            placeholder="Add a note..."
            maxLength={field.max}
            rows={3}
            className={`w-full p-3 bg-white border ${errors[field.key] ? 'border-red-500' : 'border-gray-200'} rounded-xl text-sm outline-none focus:border-blue-500 resize-none`}
            value={data[field.key] || ''}
            onChange={(e) => updateFields({ [field.key]: e.target.value })}
          />
          <div className="flex justify-between text-[10px]">
            <span className="text-red-500">{errors[field.key]}</span>
            <span className="font-medium text-gray-400">{data[field.key]?.length || 0}/{field.max}</span>
          </div>
        </div>
      ))}
    </div>
  );
}