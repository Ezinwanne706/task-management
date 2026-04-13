'use client';

import { useState } from 'react';
import { Send, Smile, Paperclip } from 'lucide-react';

interface CommentInputProps {
  onAddComment: (text: string) => void;
}

export default function CommentInput({ onAddComment }: CommentInputProps) {
  const [comment, setComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim() && typeof onAddComment === 'function') {
      onAddComment(comment);
      setComment('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="relative rounded-xl border border-gray-200">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Type a message..."
          className="w-full px-4 py-3 text-sm text-gray-900 placeholder-gray-500 bg-transparent rounded-xl focus:outline-none resize-none"
          rows={3}
        />
        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 bg-gray-50 rounded-b-xl">
          <div className="flex items-center gap-2">
            <button type="button" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors">
              <Paperclip size={18} />
            </button>
            <button type="button" className="p-2 text-gray-400 hover:text-gray-600 rounded-lg transition-colors">
              <Smile size={18} />
            </button>
          </div>
          <button
            type="submit"
            disabled={!comment.trim()}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                comment.trim() ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </form>
  );
}