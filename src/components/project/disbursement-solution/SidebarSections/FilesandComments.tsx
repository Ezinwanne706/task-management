/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import CommentsSection from '@/components/project/disbursement-solution/SidebarSections/CommentsSection';
import FilesSection from '@/components/project/disbursement-solution/SidebarSections/FilesSection';

interface FileandCommentsProps {
  projectId: string;
  currentUserId: string;
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'comments' | 'files';
}

export default function FileandComments({ 
  projectId, 
  currentUserId, 
  isOpen, 
  onClose,
  initialTab = 'comments' 
}: FileandCommentsProps) {
  const [activeTab, setActiveTab] = useState<'comments' | 'files'>(initialTab);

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
        className="absolute inset-0 bg-black/10 backdrop-blur-[2px] animate-in fade-in duration-300" 
        onClick={onClose} 
      />
      
      {/* Drawer Container */}
      <div className="relative w-full max-w-[360px] bg-[#F9FAFB] h-screen shadow-2xl flex flex-col animate-in slide-in-from-right duration-500 ease-in-out border-l border-gray-100">
        
        {/* 1. Header with Close Button only */}
        <div className="flex justify-end p-4 shrink-0">
          <button 
            onClick={onClose} 
            className="p-2 bg-white hover:bg-gray-50 rounded-xl text-gray-500 shadow-sm border border-gray-100 transition-all active:scale-95"
          >
            <X size={20} />
          </button>
        </div>

        {/* 2. Tab Navigation */}
        <div className="flex px-4 mb-4 shrink-0">
          <div className="flex w-full border-b border-gray-200">
            <button 
              onClick={() => setActiveTab('comments')}
              className={`flex-1 pb-4 text-sm font-semibold transition-all relative ${
                activeTab === 'comments' ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              Comments
              {activeTab === 'comments' && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600" />
              )}
            </button>
            <button 
              onClick={() => setActiveTab('files')}
              className={`flex-1 pb-4 text-sm font-semibold transition-all relative ${
                activeTab === 'files' ? 'text-blue-600' : 'text-gray-400'
              }`}
            >
              Files
              {activeTab === 'files' && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600" />
              )}
            </button>
          </div>
        </div>

        {/* 3. Content Area */}
        <div className="flex-1 flex flex-col min-h-0">
          {activeTab === 'comments' ? (
            <div className="flex-1 flex flex-col min-h-0 animate-in fade-in duration-300 px-4">
              <CommentsSection 
                projectId={projectId} 
                currentUserId={currentUserId} 
                onViewAll={undefined} 
                hideHeader={true}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 animate-in fade-in duration-300">
              <FilesSection 
                projectId={projectId} 
                hideHeader={true} 
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}