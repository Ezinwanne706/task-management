"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { useUser } from "@/context/UserContext";
import { getTasksAction } from "@/actions/tasks/getAllTask";
import { getUsersAction } from "@/actions/users/getAllUsers";
import TablePage from "../common/TablePage";
import { Column } from "../common/CustomTable";

export type TaskOverviewCategory = "dueToday" | "overdue" | "inProgress";

interface TaskRow {
  id: string;
  title: string;
  assigneeIds: string[];
  createdAt: string;
  deadline: string | null;
  taskStatus: string;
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

const STATUS_BADGE: Record<string, string> = {
  TO_DO: "bg-gray-50 text-gray-600 border-gray-200",
  IN_PROGRESS: "bg-blue-50 text-blue-600 border-blue-100",
  COMPLETED: "bg-green-50 text-green-700 border-green-100",
  DONE: "bg-green-50 text-green-700 border-green-100",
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

        setTasks(
          list.map((t: any) => ({
            id: t.id,
            title: t.title || "Untitled Task",
            assigneeIds: Array.isArray(t.assigneeIds) ? t.assigneeIds : [],
            createdAt: t.createdAt,
            deadline: t.deadline || null,
            taskStatus: t.taskStatus || "TO_DO",
          }))
        );
        setTotalItems(taskRes.total || list.length);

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
      key: "assigneeIds",
      header: "Assignees",
      render: (_value, task) =>
        task.assigneeIds.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {task.assigneeIds.map((id) => (
              <span
                key={id}
                className="inline-flex items-center px-2 py-0.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-md text-[11px] font-medium"
              >
                {userLookup[id] || id}
              </span>
            ))}
          </div>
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
      render: (_value, task) => (
        <span
          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase border ${
            STATUS_BADGE[task.taskStatus] || "bg-gray-50 text-gray-600 border-gray-200"
          }`}
        >
          {task.taskStatus.replace(/_/g, " ")}
        </span>
      ),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="bg-white rounded-2xl w-full max-w-5xl shadow-2xl border border-gray-200 overflow-hidden relative z-10 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-1.5 text-gray-400 hover:text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="p-6 overflow-y-auto flex-1">
          <TablePage<TaskRow>
            title={meta.title}
            description={meta.description}
            data={tasks}
            columns={columns}
            rowKey={(t) => t.id}
            isLoading={isLoading}
            emptyTitle="No tasks found"
            emptyDescription="There are no tasks in this category right now."
            currentPage={currentPage}
            hasNextPage={currentPage < totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
}