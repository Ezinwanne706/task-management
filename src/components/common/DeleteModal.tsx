'use client';

import React, { JSX } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
  confirmText = 'Delete',
  cancelText = 'Cancel',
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
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            onClick={onCancel}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 m-auto w-[90%] max-w-md h-fit bg-white rounded-2xl shadow-2xl z-[110] p-6 text-center"
          >
            {/* Icon */}
            <div className={`w-16 h-16 ${isDangerous ? 'bg-red-50 text-red-500' : 'bg-yellow-50 text-yellow-500'} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <AlertCircle size={32} />
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {title}
            </h3>

            {/* Description */}
            <p className="text-gray-500 text-sm mb-2">
              {description}
            </p>

            {/* Item Name (if provided) */}
            {itemName && (
              <p className="text-gray-700 text-sm font-semibold mb-6">
                <span className="text-gray-500">Name: </span>
                <span className="font-bold">{itemName}</span>
              </p>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                disabled={isDeleting}
                onClick={onCancel}
                className="flex-1 py-3 px-4 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cancelText}
              </button>
              <button
                disabled={isDeleting}
                onClick={onConfirm}
                className={`flex-1 py-3 px-4 ${isDangerous ? 'bg-red-500 hover:bg-red-600' : 'bg-orange-500 hover:bg-orange-600'} text-white rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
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