"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { useUser } from "@/context/UserContext";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getUsersAction } from "@/actions/users/getAllUsers";
import { getProjectById } from "@/actions/projects/getProject";
import CustomTable, { Column } from "@/components/common/CustomTable2";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { StatusBadge, TaskStatus } from "@/components/common/StatusBadge";

export type TaskOverviewCategory = "dueToday" | "overdue" | "inProgress";

interface Assignee {
  id: string;
  userId: string;
  assignedAt: string;
  assignedBy: string;
}

interface TaskRow {
  id: string;
  projectId: string;
  title: string;
  createdBy: string | null;
  assignees: Assignee[];
  createdAt: string;
  deadline: string | null;
  taskStatus: TaskStatus;
}

interface TasksModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: TaskOverviewCategory | null;
}

const CATEGORY_META: Record<TaskOverviewCategory, { title: string; description: string }> = {
  dueToday: { title: "Tasks Due Today", description: "Project tasks with a deadline today." },
  overdue: { title: "Overdue Tasks", description: "Project tasks past their deadline." },
  inProgress: { title: "Tasks In Progress", description: "Project tasks currently being worked on." },
};

const PAGE_SIZE = 10;

export default function TasksModal({ isOpen, onClose, category }: TasksModalProps) {
  const { realUser } = useUser();
  const organizationId = realUser?.organizationId;

  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [userLookup, setUserLookup] = useState<Record<string, string>>({});
  const [projectLookup, setProjectLookup] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) setCurrentPage(1);
  }, [isOpen, category]);

  useEffect(() => {
    if (!isOpen || !category || !organizationId) return;

    const loadTasks = async () => {
      setIsLoading(true);
      try {
        const params: any = {
          organizationId,
          taskType: "PROJECT",
          currentPage,
          pageSize: PAGE_SIZE,
        };

        if (category === "overdue") {
          params.overdue = true;
        } else if (category === "inProgress") {
          params.taskStatus = "IN_PROGRESS";
        } else if (category === "dueToday") {
          const now = new Date();
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
          const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59).toISOString();
          params.deadlineFrom = startOfDay;
          params.deadlineTo = endOfDay;
        }

        const [taskRes, userRes] = await Promise.all([
          getTasksAction(params),
          getUsersAction({ organizationId, pageSize: 100 }),
        ]);

        if (!taskRes.success && taskRes.error) {
          toast.error(taskRes.error);
        }

        let list = Array.isArray(taskRes.data) ? taskRes.data : [];

        if (category === "dueToday") {
          list = list.filter((t: any) => {
            const status = (t.taskStatus || "").toUpperCase();
            return status !== "COMPLETED" && status !== "DONE";
          });
        }

        const mappedTasks = list.map((t: any) => ({
          id: t.id,
          projectId: t.projectId || "",
          title: t.title || "Untitled Task",
          createdBy: t.createdBy || null,
          assignees: Array.isArray(t.assignees) ? t.assignees : [],
          createdAt: t.createdAt,
          deadline: t.deadline || null,
          taskStatus: (t.taskStatus?.toUpperCase() || "TO_DO") as TaskStatus,
        }));

        setTasks(mappedTasks);
        setTotalItems(taskRes.total || list.length);

        // Fetch project names for unique project IDs
        const uniqueProjectIds = Array.from(
          new Set(mappedTasks.map((t) => t.projectId).filter(Boolean))
        );

        if (uniqueProjectIds.length > 0) {
          const projectLookupData: Record<string, string> = {};
          
          try {
            await Promise.all(
              uniqueProjectIds.map(async (projectId) => {
                const projectRes = await getProjectById({ id: projectId });
                if (projectRes.success && projectRes.data) {
                  // Use 'title' field first (from API response), fallback to 'name'
                  projectLookupData[projectId] = projectRes.data.title || projectRes.data.name || projectId;
                } else {
                  projectLookupData[projectId] = projectId;
                }
              })
            );
            setProjectLookup(projectLookupData);
          } catch (err) {
            console.error("Failed to load project names:", err);
            // Fallback to project IDs if fetching fails
            uniqueProjectIds.forEach((id) => {
              projectLookupData[id] = id;
            });
            setProjectLookup(projectLookupData);
          }
        }

        if (userRes.success) {
          const lookup: Record<string, string> = {};
          (userRes.data || []).forEach((u: any) => {
            const id = u.id || u.userId;
            const name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
            if (id) lookup[id] = name || u.email || id;
          });
          setUserLookup(lookup);
        }
      } catch (err) {
        console.error("Failed to load tasks:", err);
        toast.error("Failed to load tasks.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
  }, [isOpen, category, organizationId, currentPage]);

  if (!isOpen || !category) return null;

  const meta = CATEGORY_META[category];
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  const columns: Column<TaskRow>[] = [
    {
      key: "title",
      header: "Task Name",
      cellClassName: "font-bold text-gray-900",
    },
    {
      key: "projectId",
      header: "Project Name",
      render: (_value, task) => (
        <span className="text-gray-600 text-xs font-medium">
          {projectLookup[task.projectId] || task.projectId || "—"}
        </span>
      ),
    },
    {
      key: "createdBy",
      header: "Created By",
      render: (_value, task) => (
        <span className="text-gray-600 text-xs">
          {task.createdBy ? userLookup[task.createdBy] || task.createdBy : "—"}
        </span>
      ),
    },
    {
      key: "assignees",
      header: "Owner",
      render: (_value, task) =>
        task.assignees.length > 0 ? (
          <span className="inline-flex items-center px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-[11px] font-medium">
            {userLookup[task.assignees[0].userId] || task.assignees[0].userId}
          </span>
        ) : (
          <span className="text-gray-400 italic text-[11px]">Unassigned</span>
        ),
    },
    {
      key: "createdAt",
      header: "Date Created",
      render: (_value, task) => (
        <span className="text-gray-600 text-xs">
          {task.createdAt ? new Date(task.createdAt).toLocaleDateString() : "—"}
        </span>
      ),
    },
    {
      key: "deadline",
      header: "Deadline",
      render: (_value, task) => (
        <span className="text-gray-600 text-xs">
          {task.deadline ? new Date(task.deadline).toLocaleDateString() : "No deadline"}
        </span>
      ),
    },
    {
      key: "taskStatus",
      header: "Status",
      render: (_value, task) => <StatusBadge status={task.taskStatus} />,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-6xl shadow-2xl border border-gray-200 overflow-hidden relative z-10 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-1.5 text-gray-400 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{meta.title}</h2>
            <p className="text-sm text-gray-600 mt-1">{meta.description}</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <LoadingSpinner size="lg" message="Loading tasks..." />
            </div>
          ) : (
            <CustomTable<TaskRow>
              data={tasks}
              columns={columns}
              rowKey={(t) => t.id}
              emptyMessage="There are no tasks in this category right now."
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>
    </div>
  );
}