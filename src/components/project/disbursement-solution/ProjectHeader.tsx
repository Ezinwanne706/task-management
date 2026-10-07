"use client";

import { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  MessageSquare,
  Bell,
  MoreHorizontal,
  Calendar,
  User2,
  Flag,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Project, useProjects } from "@/context/ProjectContext";
import { useToast } from "@/components/ui/toast";
import { StatusBadge } from "@/components/common/StatusBadge";
import DeleteModal from "@/components/common/DeleteModal";
import { editProject } from "@/actions/projects/editProjects";
import { deleteProject } from "@/actions/projects/deleteProject";
import { getOneUserAction } from "@/actions/users/getOneUser";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import ProjectDetailsStep from "@/components/project/ProjectForm/ProjectDetailsStep";

interface ProjectHeaderProps {
  project: Project;
  onCommentClick?: () => void; // ✅ Navigate to comment section
  onNotificationClick?: () => void; // ✅ Navigate to task section
}

interface DeleteProjectResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  error?: string;
}

// Helper to match the slug generation in ProjectContext
const slugify = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");

export default function ProjectHeader({
  project,
  onCommentClick,
  onNotificationClick,
}: Readonly<ProjectHeaderProps>) {
  const router = useRouter();
  const { showToast } = useToast();
  const { updateProject, removeProject } = useProjects();

  const [isOpen, setIsOpen] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const [editFormData, setEditFormData] = useState({
    title: project.title || "",
    description: project.description || "",
    deadline: project.deadline
      ? new Date(project.deadline).toISOString().split("T")[0]
      : "",
  });

  const [animatedProgress, setAnimatedProgress] = useState(0);
  const [creatorName, setCreatorName] = useState("Loading...");
  const menuRef = useRef<HTMLDivElement>(null);

  // These now come from ProjectContext's aggregation, which already
  // excludes isDeleted tasks and uses isCompleted === true for "completed".
  const totalTasks = project.tasks?.total || 0;
  const completedTasks = project.tasks?.completed || 0;
  const ongoingTasksCount = totalTasks - completedTasks;
  const tasksDueSoon = project.tasks?.dueSoon || 0;

  useEffect(() => {
    setEditFormData({
      title: project.title || "",
      description: project.description || "",
      deadline: project.deadline
        ? new Date(project.deadline).toISOString().split("T")[0]
        : "",
    });
    setAnimatedProgress(project.progress || 0);
  }, [project]);

  useEffect(() => {
    const fetchCreator = async () => {
      if (!project.createdBy) return setCreatorName("System");
      const res = await getOneUserAction(project.createdBy);
      if (res.success && res.data) {
        setCreatorName(`${res.data.firstName} ${res.data.lastName}`);
      } else {
        setCreatorName("Unknown");
      }
    };
    fetchCreator();
  }, [project.createdBy]);

  const initiateDelete = async () => {
    setIsMenuOpen(false);
    setIsVerifying(true);
    try {
      const res = await getTasksAction({ projectId: project.id });
      if (res.success && res.data) {
        // Exclude soft-deleted tasks before checking for in-progress work
        const activeTasks = res.data.filter(
          (task: any) => task.isDeleted !== true,
        );
        const hasInProgress = activeTasks.some(
          (task: any) => task.taskStatus === "IN_PROGRESS",
        );
        if (hasInProgress) {
          setShowWarningModal(true);
        } else {
          setShowDeleteModal(true);
        }
      } else {
        if (ongoingTasksCount > 0) setShowWarningModal(true);
        else setShowDeleteModal(true);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const confirmDelete = async () => {
    try {
      const res = (await deleteProject(project.id)) as DeleteProjectResponse;
      const isSuccess = res?.status === true || res?.success === true;

      if (isSuccess) {
        showToast("Project deleted successfully", "success");
        removeProject(project.id);
        setShowDeleteModal(false);
        router.push("/dashboard/projects");
        router.refresh();
      } else {
        showToast(res?.message || res?.error || "Delete failed", "error");
      }
    } catch (error) {
      console.error("Delete error:", error);
      showToast("An unexpected error occurred", "error");
    }
  };

  const handleSaveEdit = async () => {
    setIsSaving(true);
    try {
      const formattedDate = new Date(editFormData.deadline).toISOString();
      const res = await editProject(project.id, {
        title: editFormData.title,
        description: editFormData.description.trim() || " ",
        deadline: formattedDate,
        dueDate: formattedDate,
      });

      if (res) {
        const updatedData = res.data || res;

        // Calculate new slug
        const idSuffix = project.id.split("-").pop()?.toLowerCase();
        const newSlug = `${slugify(editFormData.title)}-${idSuffix}`;

        // Update local context with new data and new slug
        updateProject(project.id, { ...updatedData, slug: newSlug });

        setIsEditing(false);
        showToast("Project updated successfully", "success");

        // Update browser URL to reflect the new slug
        router.replace(`/dashboard/projects/${newSlug}`, { scroll: false });
        router.refresh();
      }
    } catch (error) {
      showToast("Update failed", "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <header className="relative border-b border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 text-[var(--pt-text)] sm:p-10">
      <div className="mb-10 flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#4F46E5] text-xl font-bold text-white shadow-md">
            {(project.title || "P").charAt(0).toUpperCase()}
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="group flex items-center gap-2 text-left outline-none"
          >
            <h1 className="text-3xl font-extrabold text-[var(--pt-text)]">
              {project.title}
            </h1>
            <ChevronDown
              className={`text-[var(--pt-muted)] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
              size={28}
            />
          </button>
        </div>

        <div className="flex items-center gap-4">
          {/* ✅ Comment Button - Navigates to Comments Section */}
          <button
            onClick={onCommentClick}
            className="group relative rounded-2xl p-3 text-[var(--pt-muted)] transition-all hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-accent)]"
          >
            {isVerifying && (
              <Loader2
                className="absolute inset-0 m-auto animate-spin text-[var(--pt-accent)]"
                size={20}
              />
            )}
            <MessageSquare
              size={24}
              className={`${isVerifying ? "opacity-20" : ""} transition-transform group-hover:scale-110`}
            />
          </button>

          {/* ✅ Notification Button - Navigates to Tasks Section */}
          <button
            onClick={onNotificationClick}
            className="group relative rounded-2xl p-3 text-[var(--pt-muted)] transition-all hover:bg-[var(--pt-surface-hover)] hover:text-amber-600"
          >
            <Bell
              size={24}
              className="transition-transform group-hover:scale-110"
            />
            <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[var(--pt-surface)] bg-[var(--pt-accent)] text-[10px] font-bold text-white">
              {tasksDueSoon}
            </span>
          </button>
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="rounded-2xl p-3 text-[var(--pt-muted)] transition-all hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
            >
              <MoreHorizontal size={24} />
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 z-50 mt-3 w-52 rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] py-2 shadow-2xl">
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setIsMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm font-bold text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
                >
                  <Pencil size={18} /> Edit Project
                </button>
                <button
                  onClick={initiateDelete}
                  disabled={isVerifying}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm font-bold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  {isVerifying ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Trash2 size={18} />
                  )}{" "}
                  Delete Project
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        className={`overflow-hidden transition-all duration-500 ${isOpen ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0"}`}
      >
        <h3 className="mb-4 text-[11px] font-black tracking-[0.15em] text-[var(--pt-muted)] uppercase">
          Details
        </h3>
        <div className="mb-12 grid grid-cols-2 gap-8 lg:grid-cols-4">
          <DetailItem
            label="Status"
            value="In Progress"
            type="status"
            icon={<CheckCircle2 size={20} className="text-[#EAAA08]" />}
            bg="bg-[#FEF9C3] dark:bg-yellow-950/40"
          />
          <DetailItem
            label="Deadline"
            value={
              project.deadline
                ? new Date(project.deadline).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"
            }
            icon={<Calendar size={20} className="text-[#7C3AED]" />}
            bg="bg-[#F5F3FF] dark:bg-violet-950/40"
          />
          <DetailItem
            label="Priority"
            value={project.projectPriority || "High"}
            type="priority"
            icon={
              <AlertTriangle size={20} className="text-[var(--pt-muted)]" />
            }
            bg="bg-[var(--pt-surface-hover)]"
          />
          <DetailItem
            label="Created By"
            value={creatorName}
            icon={<User2 size={20} className="text-[#E11D48]" />}
            bg="bg-[#FFF1F2] dark:bg-rose-950/40"
          />
        </div>

        <h3 className="mb-4 text-[11px] font-black tracking-[0.15em] text-[var(--pt-muted)] uppercase">
          Description
        </h3>
        <p className="mb-12 max-w-5xl text-[15px] leading-relaxed text-[var(--pt-muted)]">
          {project.description}
        </p>

        <div className="mb-12">
          <div className="mb-4 flex items-end justify-between">
            <h3 className="text-[11px] font-black tracking-[0.15em] text-[var(--pt-muted)] uppercase">
              Progress{" "}
              <span className="ml-1 text-red-500">
                ({completedTasks}/{totalTasks})
              </span>
            </h3>
            <span className="text-lg font-bold text-red-500">
              {project.progress || 0}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--pt-surface-hover)]">
            <div
              className="h-full bg-[#D92D20] transition-all duration-1000"
              style={{
                width: `${animatedProgress}%`,
                backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.2) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.2) 75%, transparent 75%, transparent)`,
                backgroundSize: "12px 12px",
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <StatCard label="Completed Tasks" value={completedTasks} />
          <StatCard label="Ongoing Tasks" value={ongoingTasksCount} />
          <StatCard label="Due Soon" value={tasksDueSoon} />
        </div>
      </div>

      {/* ✅ Using DeleteModal component - Warning Modal */}
      <DeleteModal
        isOpen={showWarningModal}
        title="Deletion Blocked"
        description={`You cannot delete "${project.title}" while tasks are currently In Progress.`}
        onCancel={() => setShowWarningModal(false)}
        onConfirm={() => setShowWarningModal(false)}
        confirmText="Back to Project"
        cancelText="Close"
        isDangerous={false}
        isDeleting={false}
      />

      {/* ✅ Using DeleteModal component - Delete Modal */}
      <DeleteModal
        isOpen={showDeleteModal}
        title="Delete Project?"
        description="This action is permanent. All history will be lost forever."
        itemName={project.title}
        isDeleting={false}
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        isDangerous={true}
      />

      {/* EDIT MODAL */}
      {isEditing && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[40px] border border-[var(--pt-border)] bg-[var(--pt-surface)] p-10 shadow-2xl">
            <button
              onClick={() => setIsEditing(false)}
              className="absolute top-8 right-8 text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
            >
              <X size={24} />
            </button>
            <h2 className="mb-10 text-3xl font-extrabold text-[var(--pt-text)]">
              Edit Project
            </h2>
            <ProjectDetailsStep
              formData={editFormData}
              handleInputChange={(e: any) =>
                setEditFormData((prev) => ({
                  ...prev,
                  [e.target.name]: e.target.value,
                }))
              }
            />
            <div className="mt-12 flex gap-4">
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 rounded-2xl bg-[var(--pt-surface-hover)] py-4 font-bold text-[var(--pt-text)] hover:opacity-90"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={isSaving}
                className="flex flex-1 items-center justify-center rounded-2xl bg-[#4F46E5] py-4 font-bold text-white hover:opacity-90 disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  "Update Project"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-[24px] border border-[var(--pt-border)] bg-[var(--pt-surface-hover)] p-6">
      <div className="flex items-center gap-4">
        <div className="flex h-10 w-10 items-center justify-center">
          <CheckCircle2 size={30} className="text-[#EAAA08]" />
        </div>
        <span className="text-[16px] font-bold text-[var(--pt-text)]">
          {label}
        </span>
      </div>
      <span className="text-3xl font-black text-[var(--pt-text)]">
        {String(value).padStart(2, "0")}
      </span>
    </div>
  );
}

function DetailItem({ label, value, type, icon, bg }: any) {
  const getPriorityBadgeStyles = (priority: string) => {
    const p = String(priority).toUpperCase();
    switch (p) {
      case "HIGH":
        return "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60";
      case "MEDIUM":
      case "MID":
        return "bg-orange-50 text-orange-500 border-orange-100 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-900/60";
      case "LOW":
        return "bg-green-50 text-green-600 border-green-100 dark:bg-green-950/40 dark:text-green-300 dark:border-green-900/60";
      default:
        return "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)] border-[var(--pt-border)]";
    }
  };

  // ✅ Map status string to StatusBadge type
  const mapStatusToType = (
    status: string,
  ): "TO_DO" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE" => {
    const normalized = status.toUpperCase().replace(/\s+/g, "_");
    switch (normalized) {
      case "IN_PROGRESS":
        return "IN_PROGRESS";
      case "COMPLETED":
        return "COMPLETED";
      case "OVERDUE":
        return "OVERDUE";
      default:
        return "TO_DO";
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div
        className={`flex h-12 w-12 items-center justify-center ${bg} rounded-2xl`}
      >
        {icon}
      </div>
      <div>
        <p className="mb-1 text-[10px] font-black tracking-[0.1em] text-[var(--pt-muted)] uppercase">
          {label}
        </p>
        {type === "status" ? (
          // ✅ Use StatusBadge component
          <StatusBadge status={mapStatusToType(value)} />
        ) : type === "priority" ? (
          <span
            className={`flex items-center gap-1.5 rounded-full border px-4 py-1 text-[12px] font-bold ${getPriorityBadgeStyles(value)}`}
          >
            <Flag size={12} fill="currentColor" /> {value}
          </span>
        ) : (
          <p className="text-[15px] font-extrabold text-[var(--pt-text)]">
            {value}
          </p>
        )}
      </div>
    </div>
  );
}
