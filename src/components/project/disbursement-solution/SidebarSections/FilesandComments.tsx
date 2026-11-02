/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import CommentsSection from "@/components/project/disbursement-solution/SidebarSections/CommentsSection";
import FilesSection from "@/components/project/disbursement-solution/SidebarSections/FilesSection";

interface FileandCommentsProps {
  projectId: string;
  currentUserId: string;
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "comments" | "files";
}

export default function FileandComments({
  projectId,
  currentUserId,
  isOpen,
  onClose,
  initialTab = "comments",
}: FileandCommentsProps) {
  const [activeTab, setActiveTab] = useState<"comments" | "files">(initialTab);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px] duration-300 animate-in fade-in"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative flex h-screen w-full max-w-[360px] flex-col border-l border-[var(--pt-border)] bg-[var(--pt-surface)] text-[var(--pt-text)] shadow-2xl duration-500 ease-in-out animate-in slide-in-from-right">
        {/* Header */}
        <div className="flex shrink-0 justify-end p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 text-[var(--pt-muted)] shadow-sm transition-all hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)] active:scale-95"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="mb-4 flex shrink-0 px-4">
          <div className="flex w-full border-b border-[var(--pt-border)]">
            <button
              type="button"
              onClick={() => setActiveTab("comments")}
              className={`relative flex-1 pb-4 text-sm font-semibold transition-all ${
                activeTab === "comments"
                  ? "text-[var(--pt-accent)]"
                  : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              }`}
            >
              Comments
              {activeTab === "comments" && (
                <div className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--pt-accent)]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("files")}
              className={`relative flex-1 pb-4 text-sm font-semibold transition-all ${
                activeTab === "files"
                  ? "text-[var(--pt-accent)]"
                  : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              }`}
            >
              Files
              {activeTab === "files" && (
                <div className="absolute right-0 bottom-0 left-0 h-[2px] bg-[var(--pt-accent)]" />
              )}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex min-h-0 flex-1 flex-col">
          {activeTab === "comments" ? (
            <div className="flex min-h-0 flex-1 flex-col px-4 duration-300 animate-in fade-in">
              <CommentsSection
                projectId={projectId}
                currentUserId={currentUserId}
                onViewAll={undefined}
                hideHeader={true}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 duration-300 animate-in fade-in">
              <FilesSection projectId={projectId} hideHeader={true} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
