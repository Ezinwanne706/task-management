// app/projects/disbursement-solution/components/SidebarSections/CommentInput.tsx
'use client';

import { useState } from 'react';
import { Send, Smile, Paperclip } from 'lucide-react';

interface CommentInputProps {
  onAddComment: (text: string) => void;
}

export default function CommentInput({ onAddComment }: CommentInputProps) {
  const [comment, setComment] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      onAddComment(comment);
      setComment('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className={`relative rounded-xl border transition-all ${isFocused ? 'border-blue-500 ring-2 ring-blue-50' : 'border-gray-200'}`}>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Type a message..."
          className="w-full px-4 py-3 text-sm text-gray-900 placeholder-gray-500 bg-transparent rounded-xl focus:outline-none resize-none"
          rows={3}
        />
        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 bg-gray-50 rounded-b-xl">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Paperclip size={18} />
            </button>
            <button
              type="button"
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Smile size={18} />
            </button>
          </div>
          <button
            type="submit"
            disabled={!comment.trim()}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${comment.trim() ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </form>
  );
}