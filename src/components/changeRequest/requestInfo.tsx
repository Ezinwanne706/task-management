"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { FileText, Loader2, ChevronDown, Search, X } from "lucide-react";
import { getProjectsAction } from "@/actions/projects/getProject";

interface StepProps {
  data: {
    projectId?: string;
    projectName?: string;
    typeOfChange?: string;
    presentSituation?: string;
    justification?: string;
    informationAsset?: string;
    newChangesRequired?: string;
    benefitsOfChange?: string;
    [key: string]: unknown;
  };
  updateFields: (fields: Record<string, unknown>) => void;
  errors?: Record<string, string>;
}

interface Project {
  id: string;
  name: string;
  title?: string;
  status?: string;
}

export default function RequestInfoSection({
  data,
  updateFields,
  errors = {},
}: StepProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const result = await getProjectsAction({
        currentPage: 1,
        pageSize: 100,
      });

      if (result.success && Array.isArray(result.data)) {
        const mappedProjects: Project[] = result.data.map(
          (p: {
            id: string;
            name?: string;
            title?: string;
            status?: string;
          }) => ({
            id: p.id,
            name: p.name || p.title || p.id,
            title: p.title,
            status: p.status || "UNKNOWN",
          }),
        );
        setProjects(mappedProjects);

        if (data.projectId) {
          const selected = mappedProjects.find((p) => p.id === data.projectId);
          if (selected) setSearchTerm(selected.name);
        }
      } else {
        setProjects([]);
      }
    } catch {
      setProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  }, [data.projectId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredProjects = projects.filter((project) =>
    project.name?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleProjectSelect = (projectId: string) => {
    const selectedProject = projects.find((p) => p.id === projectId);
    if (!selectedProject) return;

    setSearchTerm(selectedProject.name);
    updateFields({
      projectId: selectedProject.id,
      projectName: selectedProject.name,
    });
    setIsDropdownOpen(false);
    setHighlightedIndex(-1);
  };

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

  const clearSelection = () => {
    setSearchTerm("");
    updateFields({
      projectId: "",
      projectName: "",
    });
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const textAreas = [
    {
      label: "Description of Present Situation that Needs Change",
      key: "presentSituation",
      max: 400,
    },
    {
      label: "Justification of Change",
      key: "justification",
      max: 400,
    },
  ] as const;

  const moreTextAreas = [
    {
      label: "Details of new Change(s) required",
      key: "newChangesRequired",
      max: 400,
    },
    {
      label: "Benefits of Change",
      key: "benefitsOfChange",
      max: 400,
    },
  ] as const;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-gray-100 bg-gray-50 p-4">
        <div className="rounded-lg border border-gray-100 bg-white p-2 text-gray-400 shadow-sm">
          <FileText size={20} />
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900">
            Request Information
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Fill in the basic details that describe the project change. You can
            always update later
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1.5" ref={dropdownRef}>
          <label className="text-xs font-bold text-gray-700">
            Project Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                placeholder={
                  loadingProjects
                    ? "Loading projects..."
                    : "Search for a project..."
                }
                value={searchTerm}
                onChange={handleInputChange}
                onFocus={() => {
                  if (projects.length > 0) setIsDropdownOpen(true);
                }}
                onBlur={() => {
                  setTimeout(() => setIsDropdownOpen(false), 200);
                }}
                className={`w-full rounded-xl border bg-white p-3 pl-9 pr-10 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-50 ${
                  errors.projectName ? "border-red-500" : "border-gray-200"
                }`}
                disabled={loadingProjects}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSelection}
                  className="absolute right-9 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsDropdownOpen((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <ChevronDown
                  size={16}
                  className={`transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
            </div>

            {isDropdownOpen && (
              <div className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
                {loadingProjects ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                    <span className="ml-2 text-sm text-gray-400">
                      Loading projects...
                    </span>
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="py-4 text-center text-sm text-gray-400">
                    {searchTerm
                      ? "No projects found matching your search."
                      : "No projects available."}
                  </div>
                ) : (
                  filteredProjects.map((project, index) => (
                    <button
                      key={project.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleProjectSelect(project.id)}
                      onMouseEnter={() => setHighlightedIndex(index)}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors hover:bg-gray-50 ${
                        highlightedIndex === index ? "bg-gray-50" : ""
                      } ${data.projectId === project.id ? "bg-blue-50" : ""}`}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium text-gray-800">
                          {project.name}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          Status: {project.status}
                        </span>
                      </div>
                      {data.projectId === project.id && (
                        <span className="ml-2 text-xs font-medium text-blue-600">
                          ✓
                        </span>
                      )}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          {errors.projectName && (
            <p className="text-xs text-red-500">{errors.projectName}</p>
          )}
          {projects.length === 0 && !loadingProjects && (
            <p className="text-xs text-amber-500">
              No projects found. Please create a project first.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">
            Type of Change <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Process, Infrastructure, Supplier, etc"
            className={`w-full rounded-xl border bg-white p-3 text-sm outline-none focus:border-blue-500 ${
              errors.typeOfChange ? "border-red-500" : "border-gray-200"
            }`}
            value={data.typeOfChange || ""}
            onChange={(e) => updateFields({ typeOfChange: e.target.value })}
          />
          {errors.typeOfChange && (
            <p className="text-xs text-red-500">{errors.typeOfChange}</p>
          )}
        </div>
      </div>

      {textAreas.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">
            {field.label} <span className="text-red-500">*</span>
          </label>
          <textarea
            placeholder="Add a note..."
            maxLength={field.max}
            rows={3}
            className={`w-full resize-none rounded-xl border bg-white p-3 text-sm outline-none focus:border-blue-500 ${
              errors[field.key] ? "border-red-500" : "border-gray-200"
            }`}
            value={(data[field.key] as string) || ""}
            onChange={(e) => updateFields({ [field.key]: e.target.value })}
          />
          <div className="flex justify-between text-[10px]">
            <span className="text-red-500">{errors[field.key]}</span>
            <span className="font-medium text-gray-400">
              {((data[field.key] as string) || "").length}/{field.max}
            </span>
          </div>
        </div>
      ))}

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-700">
          System or Information Asset to Change{" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="Identify all software, hardware, information, process, database, etc that may require change."
          className={`w-full rounded-xl border bg-white p-3 text-sm outline-none focus:border-blue-500 ${
            errors.informationAsset ? "border-red-500" : "border-gray-200"
          }`}
          value={data.informationAsset || ""}
          onChange={(e) => updateFields({ informationAsset: e.target.value })}
        />
        {errors.informationAsset && (
          <p className="text-xs text-red-500">{errors.informationAsset}</p>
        )}
      </div>

      {moreTextAreas.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700">
            {field.label} <span className="text-red-500">*</span>
          </label>
          <textarea
            placeholder="Add a note..."
            maxLength={field.max}
            rows={3}
            className={`w-full resize-none rounded-xl border bg-white p-3 text-sm outline-none focus:border-blue-500 ${
              errors[field.key] ? "border-red-500" : "border-gray-200"
            }`}
            value={(data[field.key] as string) || ""}
            onChange={(e) => updateFields({ [field.key]: e.target.value })}
          />
          <div className="flex justify-between text-[10px]">
            <span className="text-red-500">{errors[field.key]}</span>
            <span className="font-medium text-gray-400">
              {((data[field.key] as string) || "").length}/{field.max}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}