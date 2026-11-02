"use client";

import React from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { ArrowRight, Loader2, X } from "lucide-react";
import Image from "next/image";

interface DepartmentFormProps {
  editingId: string | null;
  currentLeadName: string | null;
  isSubmitting: boolean;
  initialDepartmentName?: string;
  initialDescription?: string;
  onSubmit: (values: {
    departmentName: string;
    description: string;
  }) => Promise<void>;
  onCancel: () => void;
}

const departmentValidationSchema = Yup.object().shape({
  departmentName: Yup.string()
    .required("Department name is required")
    .min(2, "Department name must be at least 2 characters")
    .max(100, "Department name must not exceed 100 characters")
    .trim(),
  description: Yup.string()
    .optional()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description must not exceed 500 characters")
    .trim(),
});

export default function DepartmentForm({
  editingId,
  currentLeadName,
  isSubmitting,
  initialDepartmentName = "",
  initialDescription = "",
  onSubmit,
  onCancel,
}: DepartmentFormProps) {
  const handleFormSubmit = async (values: {
    departmentName: string;
    description: string;
  }) => {
    await onSubmit(values);
  };

  const fieldBase =
    "w-full rounded-lg border px-3 py-2.5 text-sm font-medium text-[var(--pt-text)] outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-[var(--pt-accent)] sm:rounded-2xl sm:px-5 sm:py-4 sm:text-base md:py-5 md:text-lg";

  return (
    <div className="min-h-screen w-full bg-[var(--pt-bg)] py-6 sm:py-12">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="mb-8 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm sm:mb-10 sm:rounded-lg sm:p-6 lg:p-8">
          <div className="mb-2 flex items-start gap-3 sm:gap-4">
            <div className="relative h-8 w-8 shrink-0 sm:h-10 sm:w-10 lg:h-12 lg:w-12">
              <Image
                src="/Ferris Wheel.svg"
                alt="icon"
                width={48}
                height={48}
                className="h-full w-full"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold text-[var(--pt-text)] sm:text-2xl md:text-3xl">
                {editingId ? "Edit" : "Create"} Department
              </h1>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg p-2 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)]"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>
          {editingId && currentLeadName ? (
            <p className="text-xs font-bold uppercase tracking-tight text-[var(--pt-muted)] sm:text-sm md:text-base">
              Led by {currentLeadName}
            </p>
          ) : (
            <p className="text-xs font-medium text-[var(--pt-muted)] sm:text-sm md:text-base">
              Define department details and description.
            </p>
          )}
        </div>

        <Formik
          initialValues={{
            departmentName: initialDepartmentName,
            description: initialDescription,
          }}
          validationSchema={departmentValidationSchema}
          onSubmit={handleFormSubmit}
          enableReinitialize
        >
          {({ errors, touched, values, isValid, dirty }) => (
            <Form className="space-y-6 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-4 shadow-sm sm:space-y-10 sm:rounded-lg sm:p-6 lg:p-8">
              <div className="space-y-2 sm:space-y-3">
                <label
                  htmlFor="departmentName"
                  className="block text-sm font-bold text-[var(--pt-text)] sm:text-base md:text-lg"
                >
                  Department Name
                </label>
                <Field
                  id="departmentName"
                  name="departmentName"
                  type="text"
                  placeholder="e.g. Engineering"
                  className={`${fieldBase} ${
                    touched.departmentName && errors.departmentName
                      ? "border-red-500 bg-red-50 dark:bg-red-950/20"
                      : "border-[var(--pt-border)] bg-[var(--pt-surface)] hover:border-[var(--pt-muted)]"
                  }`}
                />
                {touched.departmentName && errors.departmentName && (
                  <p className="flex items-center gap-1 text-sm font-medium text-red-600">
                    <span>✕</span> {errors.departmentName}
                  </p>
                )}
                {values.departmentName &&
                  !errors.departmentName &&
                  touched.departmentName && (
                    <p className="flex items-center gap-1 text-sm font-medium text-green-600">
                      <span>✓</span> Looks good!
                    </p>
                  )}
              </div>

              <div className="space-y-2 sm:space-y-3">
                <label
                  htmlFor="description"
                  className="block text-sm font-bold text-[var(--pt-text)] sm:text-base md:text-lg"
                >
                  Description{" "}
                  <span className="font-normal text-[var(--pt-muted)]">
                    (Optional)
                  </span>
                </label>
                <Field
                  id="description"
                  name="description"
                  as="textarea"
                  placeholder="Describe the department's purpose..."
                  rows={4}
                  className={`${fieldBase} resize-none ${
                    touched.description && errors.description
                      ? "border-red-500 bg-red-50 dark:bg-red-950/20"
                      : "border-[var(--pt-border)] bg-[var(--pt-surface)] hover:border-[var(--pt-muted)]"
                  }`}
                />
                {touched.description && errors.description && (
                  <p className="flex items-center gap-1 text-sm font-medium text-red-600">
                    <span>✕</span> {errors.description}
                  </p>
                )}
                {values.description &&
                  !errors.description &&
                  touched.description && (
                    <p className="flex items-center gap-1 text-sm font-medium text-green-600">
                      <span>✓</span> Looks good!
                    </p>
                  )}
                <p className="text-xs font-medium text-[var(--pt-muted)]">
                  {values.description.length}/500 characters
                </p>
              </div>

              <div className="flex flex-col-reverse items-center justify-end gap-3 border-t border-[var(--pt-border)] pt-4 sm:flex-row sm:gap-6 sm:pt-6">
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full py-2.5 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)] sm:w-auto sm:text-base"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isValid || !dirty}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--pt-text)] px-6 py-2.5 text-sm font-bold text-[var(--pt-bg)] shadow-lg transition-all hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:rounded-2xl sm:px-10 sm:py-4 sm:text-base md:px-12 md:py-5 md:text-lg"
                >
                  {isSubmitting ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      {editingId ? "Update" : "Proceed"}{" "}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
