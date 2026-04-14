/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Smile } from 'lucide-react';

interface CommentInputProps {
  onAddComment: (text: string) => void;
}

export default function CommentInput({ onAddComment }: CommentInputProps) {
  const [comment, setComment] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const commonEmojis = ['😊', '👍', '❤️', '🔥', '😂', '🙌', '✨', '✅'];

  // Close picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      onAddComment(comment);
      setComment('');
      setShowEmojiPicker(false);
    }
  };

  const handleEmojiClick = (emoji: string) => {
    setComment(prev => prev + emoji);
    // Keep picker open if they want to add multiple, 
    // or toggle off by uncommenting the line below:
    // setShowEmojiPicker(false); 
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 relative">
      <div className="relative rounded-xl border border-gray-200 bg-white">
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Type a message..."
          className="w-full px-4 py-3 text-sm text-gray-900 placeholder-gray-500 bg-transparent rounded-xl focus:outline-none resize-none"
          rows={3}
        />
        
        {/* Emoji Selection Popover */}
        {showEmojiPicker && (
          <div 
            ref={pickerRef}
            className="absolute bottom-14 left-4 p-2 bg-white border border-gray-100 shadow-xl rounded-xl z-[60] flex gap-2 animate-in fade-in zoom-in-95 duration-200"
          >
            {commonEmojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleEmojiClick(emoji)}
                className="hover:scale-125 transition-transform p-1 text-lg"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 bg-gray-50 rounded-b-xl">
          <div className="flex items-center gap-2">
            {/* Removed Paperclip icon as requested earlier */}
            <button 
              type="button" 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`p-2 rounded-lg transition-colors ${showEmojiPicker ? 'text-blue-600 bg-blue-50' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Smile size={18} />
            </button>
          </div>
          
          <button
            type="submit"
            disabled={!comment.trim()}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                comment.trim() ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-200 text-gray-400'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </form>
  );
}