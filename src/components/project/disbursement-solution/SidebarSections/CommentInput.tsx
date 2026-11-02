/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Smile } from "lucide-react";

interface CommentInputProps {
  onAddComment: (text: string) => void;
}

export default function CommentInput({ onAddComment }: CommentInputProps) {
  const [comment, setComment] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const commonEmojis = ["😊", "👍", "❤️", "🔥", "😂", "🙌", "✨", "✅"];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      onAddComment(comment);
      setComment("");
      setShowEmojiPicker(false);
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setComment((prev) => prev + emoji);
  };

  return (
    <form onSubmit={handleSubmit} className="relative mb-6">
      <div className="relative rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)]">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Type a message..."
          className="w-full resize-none rounded-xl bg-transparent px-4 py-3 text-sm text-[var(--pt-text)] placeholder:text-[var(--pt-muted)] focus:outline-none"
          rows={3}
        />

        {showEmojiPicker && (
          <div
            ref={pickerRef}
            className="absolute bottom-14 left-4 z-[60] flex gap-2 rounded-xl border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 shadow-xl duration-200 animate-in fade-in zoom-in-95"
          >
            {commonEmojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleEmojiClick(emoji)}
                className="p-1 text-lg transition-transform hover:scale-125"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between rounded-b-xl border-t border-[var(--pt-border)] bg-[var(--pt-surface-hover)] px-4 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`rounded-lg p-2 transition-colors ${
                showEmojiPicker
                  ? "bg-[var(--pt-accent-soft)] text-[var(--pt-accent)]"
                  : "text-[var(--pt-muted)] hover:text-[var(--pt-text)]"
              }`}
            >
              <Smile size={18} />
            </button>
          </div>

          <button
            type="submit"
            disabled={!comment.trim()}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              comment.trim()
                ? "bg-[var(--pt-accent)] text-white shadow-sm"
                : "bg-[var(--pt-surface-hover)] text-[var(--pt-muted)]"
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </form>
  );
}
