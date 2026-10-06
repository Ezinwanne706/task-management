"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Clock,
  CheckCircle2,
  Send,
  Loader2,
  AlertCircle,
  Pencil,
  Trash2,
  MoreVertical,
  Search,
} from "lucide-react";
import { useToast } from "../ui/toast";
import Link from "next/link";
import { useUser } from "@/context/UserContext";
import { createDepartmentAction } from "@/actions/departments/createDepartment";
import { editDepartmentAction } from "@/actions/departments/editDepartment";
import { deleteDepartmentAction } from "@/actions/departments/deleteDepartment";
import { getDepartmentsAction } from "@/actions/departments/getDepartment";
import { getUsersAction } from "@/actions/users/getAllUsers";
import CustomTable, { Column } from "@/components/common/CustomTable2";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import DepartmentForm from "@/components/departments/CreateDepartment";

type LeadStatus = "not_assigned" | "invite_sent" | "active";

interface Department {
  departmentId: string;
  departmentName: string;
  description: string;
  leadName: string | null;
  status: LeadStatus;
  organizationId: string;
}

interface FormState {
  editingId: string | null;
  departmentName: string;
  description: string;
  currentLeadName: string | null;
}

function DeleteDepartmentModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm animate-in fade-in zoom-in rounded-xl bg-[var(--pt-surface)] p-6 shadow-2xl duration-200 sm:rounded-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40">
          <AlertCircle className="h-6 w-6 text-red-600" />
        </div>
        <h3 className="mb-2 text-center text-lg font-bold text-[var(--pt-text)] sm:text-xl">
          Delete Department?
        </h3>
        <p className="mb-6 text-pretty text-center text-xs text-[var(--pt-muted)] sm:text-sm">
          This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 rounded-lg bg-[var(--pt-surface-hover)] px-4 py-2 text-xs font-bold text-[var(--pt-text)] transition-colors hover:opacity-90 sm:rounded-xl sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700 sm:rounded-xl sm:text-sm"
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />} Delete
          </button>
        </div>
      </div>
    </div>
  );
}

const DepartmentPage = () => {
  const { realUser } = useUser();
  const { showToast } = useToast();
  const [view, setView] = useState<"form" | "table">("table");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 10;

  const [formState, setFormState] = useState<FormState>({
    editingId: null,
    departmentName: "",
    description: "",
    currentLeadName: null,
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!realUser?.organizationId) return;

    setIsLoading(true);
    try {
      const [deptRes, userRes] = await Promise.all([
        getDepartmentsAction({
          currentPage,
          pageSize,
          search: searchTerm,
          organizationId: realUser.organizationId,
        }),
        getUsersAction({
          pageSize: 100,
          organizationId: realUser.organizationId,
        }),
      ]);

      const userList = userRes?.data || [];

      if (deptRes.success) {
        setTotalItems(deptRes.total || 0);

        const normalized: Department[] = deptRes.data.map((item: any) => {
          const deptId = item.id;
          const teamLeadUser = userList.find(
            (u: any) =>
              u.departmentId === deptId &&
              (u.userType === "TEAMLEAD" || u.role === "TEAMLEAD"),
          );

          let foundLeadName = null;
          let calculatedStatus: LeadStatus = "not_assigned";

          if (teamLeadUser) {
            foundLeadName =
              `${teamLeadUser.firstName || ""} ${teamLeadUser.lastName || ""}`.trim();
            const rawStatus = teamLeadUser.status?.toLowerCase() || "";
            calculatedStatus =
              rawStatus === "active" ? "active" : "invite_sent";
          }

          return {
            departmentId: deptId,
            departmentName: item.name,
            description: item.description || "",
            leadName: foundLeadName,
            status: calculatedStatus,
            organizationId: item.organizationId,
          };
        });

        setDepartments(normalized);
        setView("table");
      }
    } catch {
      showToast("Sync failed", "error");
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchTerm, showToast, realUser?.organizationId, pageSize]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, currentPage, loadData]);

  const handleFormSubmit = async (values: {
    departmentName: string;
    description: string;
  }) => {
    if (!realUser?.organizationId) {
      showToast("Session error: Organization ID missing", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        departmentName: values.departmentName,
        description: values.description,
        organizationId: realUser.organizationId,
      };

      const action = formState.editingId
        ? editDepartmentAction(formState.editingId, payload)
        : createDepartmentAction(payload);

      const res = await action;
      if (res?.message) {
        showToast(
          `Department ${formState.editingId ? "updated" : "created"}`,
          "success",
        );
        resetForm();
        await loadData();
        setView("table");
      } else {
        showToast(res?.message || "Operation failed", "error");
      }
    } catch (error: any) {
      showToast(error?.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!idToDelete) return;
    setIsSubmitting(true);
    try {
      const res = await deleteDepartmentAction(idToDelete);
      if (res?.message) {
        showToast("Department deleted", "success");
        await loadData();
      } else if ((res as any)?.error) {
        showToast((res as any).error, "error");
      }
    } catch (error: any) {
      showToast(error.message || "Delete failed", "error");
    } finally {
      setIsSubmitting(false);
      setIsDeleteModalOpen(false);
      setIdToDelete(null);
    }
  };

  const resetForm = () => {
    setFormState({
      editingId: null,
      departmentName: "",
      description: "",
      currentLeadName: null,
    });
  };

  const openEditForm = (dept: Department) => {
    setFormState({
      editingId: dept.departmentId,
      departmentName: dept.departmentName,
      description: dept.description,
      currentLeadName: dept.leadName,
    });
    setView("form");
  };

  const handleCancelForm = () => {
    setView("table");
    resetForm();
  };

  const renderStatusBadge = (dept: Department) => {
    switch (dept.status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-green-200/50 bg-green-50 px-2 py-0.5 text-[9px] font-black uppercase text-green-700 dark:bg-green-950/40 dark:text-green-400">
            <CheckCircle2 size={10} /> Active
          </span>
        );
      case "invite_sent":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-200/50 bg-amber-50 px-2 py-0.5 text-[9px] font-black uppercase text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            <Clock size={10} /> Invite Sent
          </span>
        );
      default:
        return (
          <Link
            href={`/dashboard/teamleads?deptId=${dept.departmentId}&autoOpen=true`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pt-text)] px-3 py-1 text-[9px] font-bold uppercase text-[var(--pt-bg)] shadow-sm transition-all hover:opacity-90 active:scale-95 sm:text-[10px]"
          >
            <Send size={10} /> Invite
          </Link>
        );
    }
  };

  const columns: Column<Department>[] = [
    {
      key: "departmentName",
      header: "Department Name",
      render: (_value, dept) => (
        <div className="min-w-0">
          <span className="block truncate text-sm font-bold text-[var(--pt-text)] md:text-base">
            {dept.departmentName}
          </span>
          <span className="mt-0.5 block truncate text-xs font-medium text-[var(--pt-muted)] md:text-sm">
            {dept.description}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (_value, dept) => renderStatusBadge(dept),
    },
    {
      key: "actions",
      header: "ACTIONS",
      headerClassName: "text-right",
      cellClassName: "text-right",
      render: (_value, dept) => (
        <div className="relative flex justify-end">
          <button
            type="button"
            onClick={() =>
              setActiveMenu(
                activeMenu === dept.departmentId ? null : dept.departmentId,
              )
            }
            className="rounded-full p-1.5 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] sm:p-2"
            aria-label="Actions menu"
          >
            <MoreVertical size={18} strokeWidth={3} />
          </button>

          {activeMenu === dept.departmentId && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setActiveMenu(null)}
              />
              <div className="absolute right-0 top-full z-50 mt-1 w-36 animate-in fade-in slide-in-from-top-2 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-lg duration-200 sm:w-40 sm:rounded-xl sm:py-1.5 sm:shadow-2xl">
                <button
                  type="button"
                  onClick={() => {
                    openEditForm(dept);
                    setActiveMenu(null);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-bold text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)] sm:gap-3 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Pencil
                    size={14}
                    className="shrink-0 text-[var(--pt-muted)]"
                  />{" "}
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdToDelete(dept.departmentId);
                    setIsDeleteModalOpen(true);
                    setActiveMenu(null);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40 sm:gap-3 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Trash2 size={14} className="shrink-0" /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      ),
    },
  ];

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const toolbar = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 lg:gap-6">
      <div className="relative min-w-0 flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 shrink-0 -translate-y-1/2 text-[var(--pt-muted)] sm:left-4" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search departments..."
          className="w-full rounded-lg border border-[var(--pt-border)] bg-transparent py-2.5 pl-9 pr-3 text-xs font-medium text-[var(--pt-text)] outline-none focus:border-transparent focus:ring-2 focus:ring-[var(--pt-accent)] sm:rounded-xl sm:py-3 sm:pl-10 sm:pr-4 sm:text-sm md:text-base"
        />
      </div>
      <button
        type="button"
        onClick={() => {
          resetForm();
          setView("form");
        }}
        className="flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[var(--pt-text)] px-4 py-2.5 text-xs font-bold text-[var(--pt-bg)] shadow-md transition-all hover:opacity-90 active:scale-95 sm:w-auto sm:rounded-xl sm:px-6 sm:py-3 sm:text-sm md:px-8 md:text-base"
      >
        <Plus size={16} className="sm:h-[18px] sm:w-[18px]" /> Create
      </button>
    </div>
  );

  if (view === "form") {
    return (
      <DepartmentForm
        editingId={formState.editingId}
        currentLeadName={formState.currentLeadName}
        isSubmitting={isSubmitting}
        initialDepartmentName={formState.departmentName}
        initialDescription={formState.description}
        onSubmit={handleFormSubmit}
        onCancel={handleCancelForm}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[var(--pt-bg)] py-6 sm:py-10 lg:py-12">
        <LoadingSpinner size="lg" message="Loading departments..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[var(--pt-bg)] py-6 sm:py-10 lg:py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <DeleteDepartmentModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          isLoading={isSubmitting}
        />

        <div className="mb-6 sm:mb-8 lg:mb-10">
          <h1 className="text-xl font-bold tracking-tight text-[var(--pt-text)] sm:text-3xl md:text-2xl lg:text-4xl">
            Departments
          </h1>
          <p className="mt-1 text-xs font-medium text-[var(--pt-muted)] sm:mt-2 sm:text-sm md:text-base lg:mt-3">
            Manage your organizational units
          </p>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] shadow-sm sm:rounded-2xl">
          <CustomTable<Department>
            data={departments}
            columns={columns}
            rowKey={(dept) => dept.departmentId}
            loading={isLoading}
            emptyMessage={
              searchTerm
                ? "No matching records found."
                : "No departments found."
            }
            toolbar={toolbar}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>
    </div>
  );
};

export default DepartmentPage;
