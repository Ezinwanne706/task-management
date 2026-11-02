"use client";

import React, { JSX } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DeleteModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  itemName?: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
}

const DeleteModal: React.FC<DeleteModalProps> = ({
  isOpen,
  title,
  description,
  itemName,
  isDeleting,
  onCancel,
  onConfirm,
  confirmText = "Delete",
  cancelText = "Cancel",
  isDangerous = true,
}): JSX.Element | null => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm"
            onClick={onCancel}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-[110] m-auto h-fit w-[90%] max-w-md rounded-2xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-6 text-center shadow-2xl"
          >
            {/* Icon */}
            <div
              className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${
                isDangerous
                  ? "bg-red-50 text-red-500 dark:bg-red-950/40 dark:text-red-400"
                  : "bg-yellow-50 text-yellow-500 dark:bg-yellow-950/40 dark:text-yellow-400"
              }`}
            >
              <AlertCircle size={32} />
            </div>

            {/* Title */}
            <h3 className="mb-2 text-xl font-bold text-[var(--pt-text)]">
              {title}
            </h3>

            {/* Description */}
            <p className="mb-2 text-sm text-[var(--pt-muted)]">{description}</p>

            {/* Item Name (if provided) */}
            {itemName && (
              <p className="mb-6 text-sm font-semibold text-[var(--pt-text)]">
                <span className="text-[var(--pt-muted)]">Name: </span>
                <span className="font-bold">{itemName}</span>
              </p>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                disabled={isDeleting}
                onClick={onCancel}
                className="flex-1 rounded-xl border border-[var(--pt-border)] px-4 py-3 text-sm font-bold text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {cancelText}
              </button>
              <button
                disabled={isDeleting}
                onClick={onConfirm}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  isDangerous
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-orange-500 hover:bg-orange-600"
                }`}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Deleting...</span>
                  </>
                ) : (
                  confirmText
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DeleteModal;
