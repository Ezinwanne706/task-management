"use client";

import React, { useState } from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Loader2, X, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/toast";
import { useUser } from "@/context/UserContext";
import {
  approveAction,
  declineAction,
} from "@/actions/approvalController/approvalController";

// Validation schema for modal reason
const approvalValidationSchema = Yup.object().shape({
  reason: Yup.string()
    .required("Please provide a reason for your decision")
    .min(5, "Reason must be at least 5 characters")
    .max(500, "Reason must not exceed 500 characters"),
});

interface ApprovalModalProps {
  isOpen: boolean;
  type: "APPROVE" | "DECLINE" | null;
  targetItemId: string | null;
  entityId: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * ApprovalRowActions Component
 * Dropdown menu for approve/decline actions on each row
 */
export function ApprovalRowActions({
  onApprove,
  onDecline,
  isLoading,
  isDisabled,
  disabledReason,
}: {
  onApprove: () => void;
  onDecline: () => void;
  isLoading?: boolean;
  isDisabled?: boolean;
  disabledReason?: string;
}) {
  const [open, setOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative inline-block text-left">
      <div
        onMouseEnter={() => isDisabled && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          disabled={isLoading || isDisabled}
          title={isDisabled ? disabledReason : undefined}
          className="p-2 rounded-xl text-[var(--pt-muted)] transition-all hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="1" />
            <circle cx="19" cy="12" r="1" />
            <circle cx="5" cy="12" r="1" />
          </svg>
        </button>

        {/* Tooltip for disabled state */}
        {showTooltip && isDisabled && disabledReason && (
          <div className="absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[var(--pt-text)] px-2 py-1 text-xs text-[var(--pt-surface)] shadow-lg">
            {disabledReason}
          </div>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop overlay */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setOpen(false)}
            />
            {/* Dropdown menu */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-10 z-20 w-40 overflow-hidden rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-1.5 shadow-xl"
            >
              <button
                onClick={() => {
                  setOpen(false);
                  onApprove();
                }}
                disabled={isLoading}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-green-600 transition-colors hover:bg-green-50 disabled:opacity-50 dark:hover:bg-green-950/40"
              >
                <CheckCircle2 size={14} /> Approve
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onDecline();
                }}
                disabled={isLoading}
                className="flex w-full items-center gap-2.5 rounded-xl border-t border-[var(--pt-border)] px-3 py-2 text-xs font-bold text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50 dark:hover:bg-red-950/40"
              >
                <XCircle size={14} /> Decline
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * ApprovalModal Component
 * Modal for approval/decline decision with reason input using Formik & Yup
 */
export default function ApprovalModal({
  isOpen,
  type,
  targetItemId,
  entityId,
  onClose,
  onSuccess,
}: ApprovalModalProps) {
  const { realUser } = useUser();
  const { showToast } = useToast();

  const initialValues = {
    reason: "",
  };

  const handleFormSubmit = async (
    values: { reason: string },
    { setSubmitting }: any,
  ) => {
    if (!targetItemId || !type) {
      setSubmitting(false);
      return;
    }

    try {
      let response: any;

      if (type === "APPROVE") {
        response = await approveAction(targetItemId, {
          reasonNote: values.reason,
        });
      } else {
        response = await declineAction(targetItemId, {
          reasonNote: values.reason,
        });
      }

      // Check for success response
      const isSuccess =
        response &&
        (response.status === true ||
          response.success === true ||
          response.statusCode === 200 ||
          response.statusCode === 201 ||
          !response.status);

      if (isSuccess) {
        showToast(
          response?.message ||
            (type === "APPROVE"
              ? "Approved successfully."
              : "Declined successfully."),
          "success",
        );

        // Close modal and trigger success callback
        onClose();
        onSuccess();
      } else {
        showToast(
          response?.message || "Failed to update approval status.",
          "error",
        );
      }
    } catch (error: any) {
      showToast(error?.message || "An unexpected error occurred.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-[160] m-auto h-fit w-[90%] max-w-md rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Formik
              initialValues={initialValues}
              validationSchema={approvalValidationSchema}
              onSubmit={handleFormSubmit}
            >
              {({ values, errors, touched, isSubmitting }) => (
                <Form noValidate>
                  {/* Modal Header */}
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[var(--pt-text)]">
                      {type === "APPROVE"
                        ? "Approve Request"
                        : "Decline Request"}
                    </h3>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="rounded-xl p-1 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] disabled:opacity-50"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="space-y-4">
                    {/* Error Alert */}
                    {touched.reason && errors.reason && (
                      <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900/60 dark:bg-red-950/30">
                        <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-600 dark:text-red-400" />
                        <p className="text-xs text-red-700 dark:text-red-300">
                          {errors.reason}
                        </p>
                      </div>
                    )}

                    {/* Reason Textarea */}
                    <div>
                      <label className="mb-2 block text-sm font-bold text-[var(--pt-text)]">
                        Reason <span className="text-red-500">*</span>
                      </label>
                      <Field
                        as="textarea"
                        name="reason"
                        rows={4}
                        disabled={isSubmitting}
                        placeholder="Enter reason for approval or decline..."
                        className={`w-full resize-none rounded-xl border-2 p-3 text-sm outline-none transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                          touched.reason && errors.reason
                            ? "border-red-500 bg-red-50 text-[var(--pt-text)] focus:border-red-500 dark:bg-red-950/30"
                            : "border-[var(--pt-border)] bg-[var(--pt-surface-hover)] text-[var(--pt-text)] focus:border-[var(--pt-accent)] focus:bg-[var(--pt-surface)] focus:ring-2 focus:ring-[var(--pt-accent-soft)]"
                        }`}
                      />
                    </div>

                    {/* Character Count */}
                    <div className="text-right text-xs text-[var(--pt-muted)]">
                      {values.reason.length} / 500
                    </div>

                    {/* Modal Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="flex-1 rounded-xl border border-[var(--pt-border)] py-2.5 text-xs font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !values.reason.trim()}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-70 ${
                          type === "APPROVE"
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-red-500 hover:bg-red-600"
                        }`}
                      >
                        {isSubmitting && (
                          <Loader2 size={14} className="animate-spin" />
                        )}
                        {isSubmitting ? "Processing..." : "Confirm Decision"}
                      </button>
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
