"use client";

import { useState, useEffect, useCallback } from "react";
import {
  MoreVertical,
  Loader2,
  Trash2,
  Edit2,
  X,
  Check,
  Plus,
} from "lucide-react";
import HydrationSafeButton from "@/components/ui/HydrationSafeButton";
import CommentInput from "@/components/project/disbursement-solution/SidebarSections/CommentInput";
import { createComment } from "@/actions/comments/postComments";
import { getComments } from "@/actions/comments/getComments";
import { deleteComment } from "@/actions/comments/deleteComments";
import { editComment } from "@/actions/comments/editComments";
import { getUsersAction, User } from "@/actions/users/getAllUsers";
import { useUser } from "@/context/UserContext";
import toast from "react-hot-toast";

interface CommentsSectionProps {
  projectId: string;
  currentUserId: string;
  onViewAll?: () => void;
  hideHeader?: boolean;
}

export default function CommentsSection({
  projectId,
  currentUserId,
  onViewAll,
  hideHeader = false,
}: CommentsSectionProps) {
  const { realUser } = useUser();
  const [comments, setComments] = useState<any[]>([]);
  const [orgUsers, setOrgUsers] = useState<User[]>([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [showInput, setShowInput] = useState(false);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    if (openMenuId) window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, [openMenuId]);

  const loadData = useCallback(async () => {
    if (!projectId) return;
    setIsFetching(true);
    try {
      const [usersRes, commentsRes] = await Promise.all([
        getUsersAction({ pageSize: 100 }),
        getComments(projectId),
      ]);
      const userList = usersRes.success ? usersRes.data : [];
      setOrgUsers(userList);
      if (commentsRes.success) {
        const serverData = Array.isArray(commentsRes.data)
          ? commentsRes.data
          : commentsRes.data?.comments || [];
        const hydratedData = serverData.map((c: any) => {
          const matchedUser = userList.find((u: User) => u.id === c.userId);
          return {
            ...c,
            user: {
              ...c.user,
              firstName: matchedUser?.firstName || c.user?.firstName,
              lastName: matchedUser?.lastName || c.user?.lastName,
            },
          };
        });
        const combined = hydratedData.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        setComments(combined);
      }
    } finally {
      setIsFetching(false);
    }
  }, [projectId, currentUserId, realUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddComment = async (text: string) => {
    if (!text.trim() || isPosting) return;
    setIsPosting(true);
    try {
      const res = await createComment({
        projectId,
        userId: currentUserId,
        comment: text,
      });
      if (res.success) {
        toast.success("Comment added");
        setShowInput(false);
        loadData();
      }
    } finally {
      setIsPosting(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editText.trim()) return;
    setEditingId(null);
    const res = await editComment({
      id,
      comment: editText,
      projectId,
      userId: currentUserId,
    });
    if (res.success) {
      toast.success("Comment updated");
      loadData();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await deleteComment(id);
    if (res.success) {
      toast.success("Comment deleted");
      loadData();
    }
  };

  return (
    <div
      className={`flex h-full flex-col text-[var(--pt-text)] ${
        hideHeader ? "py-0" : "py-4"
      }`}
    >
      {!hideHeader && (
        <div className="mb-6 flex shrink-0 items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-[var(--pt-text)]">
              Comments
            </h3>
            {isFetching && (
              <Loader2
                size={16}
                className="animate-spin text-[var(--pt-muted)]"
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowInput(!showInput)}
            className={`rounded-sm p-1.5 shadow-sm transition-all duration-300 ${
              showInput ? "rotate-45" : ""
            } bg-[var(--pt-surface-hover)] text-[var(--pt-text)] hover:opacity-90`}
          >
            <Plus size={18} />
          </button>
        </div>
      )}

      {showInput && (
        <div className="duration-300 animate-in fade-in slide-in-from-top-2">
          <CommentInput onAddComment={handleAddComment} />
        </div>
      )}

      <div className="custom-scrollbar mb-4 min-h-0 flex-1 space-y-6 overflow-y-auto pt-2">
        {comments.length > 0 ? (
          comments.map((comment) => {
            const firstName = comment.user?.firstName || "";
            const lastName = comment.user?.lastName || "";
            const displayName = `${firstName} ${lastName}`.trim() || "User";
            return (
              <div key={comment.id} className="relative flex items-start gap-4">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--pt-accent-soft)] text-[10px] font-bold text-[var(--pt-accent)]">
                  {displayName !== "User" ? displayName[0].toUpperCase() : "U"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-[var(--pt-text)]">
                        {displayName}
                      </p>
                      <span className="text-[10px] text-[var(--pt-muted)]">
                        • {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {comment.userId === currentUserId && (
                      <div
                        className="relative shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <HydrationSafeButton
                          onClick={() =>
                            setOpenMenuId(
                              openMenuId === comment.id ? null : comment.id,
                            )
                          }
                          className="rounded p-1 text-[var(--pt-muted)] transition-colors hover:bg-[var(--pt-surface-hover)] hover:text-[var(--pt-text)]"
                        >
                          <MoreVertical size={14} />
                        </HydrationSafeButton>
                        {openMenuId === comment.id && (
                          <div className="absolute right-0 z-50 mt-1 w-32 rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] py-1 shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(comment.id);
                                setEditText(comment.comment);
                                setOpenMenuId(null);
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-[var(--pt-text)] hover:bg-[var(--pt-surface-hover)]"
                            >
                              <Edit2 size={12} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(comment.id)}
                              className="flex w-full items-center gap-2 border-t border-[var(--pt-border)] px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {editingId === comment.id ? (
                    <div className="mt-2 flex flex-col gap-2">
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full rounded-lg border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 text-sm text-[var(--pt-text)] focus:ring-1 focus:ring-[var(--pt-accent)] focus:outline-none"
                        rows={2}
                        autoFocus
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1 text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
                        >
                          <X size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(comment.id)}
                          className="p-1 text-[var(--pt-accent)] transition-colors hover:opacity-80"
                        >
                          <Check size={16} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-0.5 text-sm leading-relaxed break-words whitespace-pre-wrap text-[var(--pt-text)]/90">
                      {comment.comment}
                    </p>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-10 text-center">
            <p className="text-[10px] font-bold tracking-widest text-[var(--pt-muted)] uppercase">
              No comments yet
            </p>
          </div>
        )}
      </div>

      {onViewAll && (
        <div className="mt-auto shrink-0 bg-[var(--pt-surface)] pt-2">
          <button
            type="button"
            onClick={onViewAll}
            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--pt-border)] py-3 font-medium text-[var(--pt-text)] transition-colors hover:bg-[var(--pt-surface-hover)]"
          >
            View All Comments
            <span className="text-lg transition-transform group-hover:translate-x-1">
              →
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
