'use client';

import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { ArrowRight, Loader2, X } from 'lucide-react';
import Image from 'next/image';

interface DepartmentFormProps {
  editingId: string | null;
  currentLeadName: string | null;
  isSubmitting: boolean;
  initialDepartmentName?: string;
  initialDescription?: string;
  onSubmit: (values: { departmentName: string; description: string }) => Promise<void>;
  onCancel: () => void;
}

// Validation Schema
const departmentValidationSchema = Yup.object().shape({
  departmentName: Yup.string()
    .required('Department name is required')
    .min(2, 'Department name must be at least 2 characters')
    .max(100, 'Department name must not exceed 100 characters')
    .trim(),
  description: Yup.string()
    .optional()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must not exceed 500 characters')
    .trim(),
});

export default function DepartmentForm({
  editingId,
  currentLeadName,
  isSubmitting,
  initialDepartmentName = '',
  initialDescription = '',
  onSubmit,
  onCancel,
}: DepartmentFormProps) {
  const handleFormSubmit = async (values: { departmentName: string; description: string }) => {
    await onSubmit(values);
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 py-6 sm:py-12">
      <div className="mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="mb-8 sm:mb-10 p-4 sm:p-6 lg:p-8 border-gray-200 bg-white rounded-xl sm:rounded-lg shadow-sm">
          <div className="flex items-start gap-3 sm:gap-4 mb-2">
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 flex-shrink-0">
              <Image
                src="/Ferris Wheel.svg"
                alt="icon"
                width={48}
                height={48}
                className="w-full h-full"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                {editingId ? 'Edit' : 'Create'} Department
              </h1>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>
          {editingId && currentLeadName ? (
            <p className="text-xs sm:text-sm md:text-base text-gray-600 font-bold uppercase tracking-tight">
              Led by {currentLeadName}
            </p>
          ) : (
            <p className="text-xs sm:text-sm md:text-base text-gray-500 font-medium">
              Define department details and description.
            </p>
          )}
        </div>

        {/* Formik Form */}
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
            <Form className="space-y-6 sm:space-y-10 bg-white rounded-xl sm:rounded-lg p-4 sm:p-6 lg:p-8 shadow-sm">
              {/* Department Name Field */}
              <div className="space-y-2 sm:space-y-3">
                <label htmlFor="departmentName" className="block text-sm sm:text-base md:text-lg font-bold text-gray-900">
                  Department Name
                </label>
                <Field
                  id="departmentName"
                  name="departmentName"
                  type="text"
                  placeholder="e.g. Engineering"
                  className={`w-full px-3 sm:px-5 py-2.5 sm:py-4 md:py-5 border rounded-lg sm:rounded-2xl outline-none font-medium text-sm sm:text-base md:text-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    touched.departmentName && errors.departmentName
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                />
                {touched.departmentName && errors.departmentName && (
                  <p className="text-sm text-red-600 font-medium flex items-center gap-1">
                    <span>✕</span> {errors.departmentName}
                  </p>
                )}
                {values.departmentName && !errors.departmentName && touched.departmentName && (
                  <p className="text-sm text-green-600 font-medium flex items-center gap-1">
                    <span>✓</span> Looks good!
                  </p>
                )}
              </div>

              {/* Description Field */}
              <div className="space-y-2 sm:space-y-3">
                <label htmlFor="description" className="block text-sm sm:text-base md:text-lg font-bold text-gray-900">
                  Description <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <Field
                  id="description"
                  name="description"
                  as="textarea"
                  placeholder="Describe the department's purpose..."
                  rows={4}
                  className={`w-full px-3 sm:px-5 py-2.5 sm:py-4 md:py-5 border rounded-lg sm:rounded-2xl outline-none resize-none font-medium text-sm sm:text-base md:text-lg transition-all focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    touched.description && errors.description
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                />
                {touched.description && errors.description && (
                  <p className="text-sm text-red-600 font-medium flex items-center gap-1">
                    <span>✕</span> {errors.description}
                  </p>
                )}
                {values.description && !errors.description && touched.description && (
                  <p className="text-sm text-green-600 font-medium flex items-center gap-1">
                    <span>✓</span> Looks good!
                  </p>
                )}
                <p className="text-xs text-gray-500 font-medium">
                  {values.description.length}/500 characters
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col-reverse sm:flex-row justify-end items-center gap-3 sm:gap-6 pt-4 sm:pt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full sm:w-auto font-bold text-gray-500 hover:text-gray-800 transition-colors py-2.5 text-sm sm:text-base"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !isValid || !dirty}
                  className="w-full sm:w-auto px-6 sm:px-10 md:px-12 py-2.5 sm:py-4 md:py-5 bg-black text-white rounded-lg sm:rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-gray-800 transition-all active:scale-95 text-sm sm:text-base md:text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-black"
                >
                  {isSubmitting ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <>
                      {editingId ? 'Update' : 'Proceed'} <ArrowRight size={18} />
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