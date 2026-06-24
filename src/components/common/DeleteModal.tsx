"use client";

import React, { useEffect } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

interface GenericDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  title = "Confirm Deletion",
  description = "Are you sure you want to delete this item? This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
}: GenericDeleteModalProps) {
  
  // Close modal instantly if the Escape key is hit
  useEffect(() => {
    if (!isOpen) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };
    
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={!isLoading ? onClose : undefined}
    >
      <div 
        className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-gray-100 scale-95 opacity-0 animate-in fade-in zoom-in-95 duration-200 fill-mode-forwards"
        onClick={(e) => e.stopPropagation()} // Keeps modal open when clicking inside card container
      >
        {/* Warning Icon Graphic */}
        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-50 border border-red-100 rounded-full text-red-600">
          <AlertCircle className="w-6 h-6" />
        </div>

        {/* Text Context Content Mapping */}
        <h3 className="mb-2 text-lg font-bold text-center text-gray-900 tracking-tight">
          {title}
        </h3>
        <p className="mb-6 text-sm text-center text-gray-500 leading-relaxed px-2">
          {description}
        </p>

        {/* Action Controls Panel */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 hover:text-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelLabel}
          </button>
          
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 border border-red-700 rounded-xl hover:bg-red-700 transition-all shadow-sm flex items-center justify-center gap-2 disabled:bg-red-400 disabled:cursor-not-allowed"
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}