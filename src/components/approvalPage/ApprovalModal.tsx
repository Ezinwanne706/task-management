'use client';

import React, { useState } from 'react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { Loader2, X, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '@/components/ui/toast';
import { useUser } from '@/context/UserContext';
import {
  approveAction,
  declineAction,
} from '@/actions/approvalController/approvalController';

// Validation schema for modal reason
const approvalValidationSchema = Yup.object().shape({
  reason: Yup.string()
    .required('Please provide a reason for your decision')
    .min(5, 'Reason must be at least 5 characters')
    .max(500, 'Reason must not exceed 500 characters'),
});

interface ApprovalModalProps {
  isOpen: boolean;
  type: 'APPROVE' | 'DECLINE' | null;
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
          className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded whitespace-nowrap z-50">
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
              className="absolute right-0 top-10 w-40 bg-white border border-gray-100 rounded-2xl shadow-xl z-20 p-1.5 overflow-hidden"
            >
              <button
                onClick={() => {
                  setOpen(false);
                  onApprove();
                }}
                disabled={isLoading}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-green-600 hover:bg-green-50 rounded-xl transition-colors disabled:opacity-50"
              >
                <CheckCircle2 size={14} /> Approve
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onDecline();
                }}
                disabled={isLoading}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors border-t border-gray-50 disabled:opacity-50"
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
    reason: '',
  };

  const handleFormSubmit = async (
    values: { reason: string },
    { setSubmitting }: any
  ) => {
    if (!targetItemId || !type) {
      console.error('❌ MISSING targetItemId or type');
      setSubmitting(false);
      return;
    }

    try {
      const activeUserDisplayName =
        `${realUser?.fullName || ''}`.trim() || 'Current User';

      let response: any;

      // MIDDLEWARE API - Approve or decline with resolved approval ID
      console.log('🔵 CALLING API with:', {
        targetItemId,
        type,
        reasonNote: values.reason,
      });

      if (type === 'APPROVE') {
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
            (type === 'APPROVE'
              ? 'Approved successfully.'
              : 'Declined successfully.'),
          'success'
        );

        // Close modal and trigger success callback
        onClose();
        onSuccess();
      } else {
        showToast(
          response?.message || 'Failed to update approval status.',
          'error'
        );
      }
    } catch (error: any) {
      console.error('Status modification error:', error);
      showToast(error?.message || 'An unexpected error occurred.', 'error');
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
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[150]"
            onClick={onClose}
          />
          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 m-auto w-[90%] max-w-md h-fit bg-white rounded-2xl shadow-2xl z-[160] p-6"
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
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">
                      {type === 'APPROVE'
                        ? 'Approve Request'
                        : 'Decline Request'}
                    </h3>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="p-1 hover:bg-gray-100 rounded-xl text-gray-400 disabled:opacity-50 transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="space-y-4">
                    {/* Error Alert */}
                    {touched.reason && errors.reason && (
                      <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-red-700">{errors.reason}</p>
                      </div>
                    )}

                    {/* Reason Textarea */}
                    <div>
                      <label className="block text-sm font-bold text-gray-900 mb-2">
                        Reason <span className="text-red-500">*</span>
                      </label>
                      <Field
                        as="textarea"
                        name="reason"
                        rows={4}
                        disabled={isSubmitting}
                        placeholder="Enter reason for approval or decline..."
                        className={`w-full p-3 border-2 rounded-xl text-sm outline-none resize-none transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                          touched.reason && errors.reason
                            ? 'border-red-500 bg-red-50 focus:border-red-500'
                            : 'border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50'
                        }`}
                      />
                    </div>

                    {/* Character Count */}
                    <div className="text-xs text-gray-500 text-right">
                      {values.reason.length} / 500
                    </div>

                    {/* Modal Actions */}
                    <div className="flex gap-3 pt-2">
                      <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="flex-1 py-2.5 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !values.reason.trim()}
                        className={`flex-1 py-2.5 text-white rounded-xl text-xs font-bold transition-colors flex justify-center items-center gap-2 ${
                          type === 'APPROVE'
                            ? 'bg-green-600 hover:bg-green-700'
                            : 'bg-red-500 hover:bg-red-600'
                        } disabled:opacity-70 disabled:cursor-not-allowed`}
                      >
                        {isSubmitting && (
                          <Loader2 size={14} className="animate-spin" />
                        )}
                        {isSubmitting ? 'Processing...' : 'Confirm Decision'}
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