// app/projects/disbursement-solution/components/SidebarSections/index.tsx
'use client';

import { useState } from 'react';
import FilesSection from './FilesSection';
import CommentsSection from './CommentsSection';
import CommentInput from './CommentInput';
import FileUpload from './FileUpload';

export default function SidebarSections() {
  const [activeSection, setActiveSection] = useState<'comments' | 'files'>('comments');
  const [comments, setComments] = useState([
    { 
      id: 1,
      user: 'Chinedum Odii', 
      time: 'Just now', 
      text: 'The API integration for task tracking is done. We just need to test it on staging.',
      avatar: 'https://i.pravatar.cc/100?u=chinedu'
    },
    { 
      id: 2,
      user: 'Bukola Alawiye', 
      time: '2 days ago', 
      text: 'Please review it before our sync tomorrow.',
      avatar: 'https://i.pravatar.cc/100?u=bukola'
    },
  ]);
  
  const [files, setFiles] = useState([
    { id: 1, name: 'Brand Guideline.pdf', size: '215 KB', type: 'pdf' },
    { id: 2, name: 'Disbursement Design.fig', size: '215 KB', type: 'figma' },
    { id: 3, name: 'Product Requirements.docx', size: '215 KB', type: 'doc' },
  ]);

  const handleAddComment = (text: string) => {
    const newComment = {
      id: comments.length + 1,
      user: 'You', // Replace with actual user
      time: 'Just now',
      text: text,
      avatar: 'https://i.pravatar.cc/100?u=currentuser'
    };
    setComments([newComment, ...comments]);
  };

  const handleAddFile = (file: File) => {
    const newFile = {
      id: files.length + 1,
      name: file.name.length > 20 ? file.name.substring(0, 17) + '...' : file.name,
      size: `${(file.size / 1024).toFixed(0)} KB`,
      type: file.type.includes('pdf') ? 'pdf' : 
            file.type.includes('figma') || file.name.endsWith('.fig') ? 'figma' : 
            'doc'
    };
    setFiles([...files, newFile]);
  };

  const handleDownloadFile = (fileName: string) => {
    // Implement actual file download logic
    console.log('Downloading:', fileName);
    // For now, we'll just simulate download
    alert(`Downloading ${fileName}`);
  };

  const handleDeleteFile = (fileId: number) => {
    setFiles(files.filter(file => file.id !== fileId));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200">
      {/* Navigation Tabs */}
      <div className="flex border-b border-gray-100">
        <button
          className={`flex-1 py-4 text-sm font-semibold ${activeSection === 'comments' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveSection('comments')}
        >
          Comments ({comments.length})
        </button>
        <button
          className={`flex-1 py-4 text-sm font-semibold ${activeSection === 'files' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => setActiveSection('files')}
        >
          Files ({files.length})
        </button>
      </div>

      {/* Active Section Content */}
      <div className="p-6">
        {activeSection === 'comments' ? (
          <>
            <CommentInput onAddComment={handleAddComment} />
            <div className="mt-8">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 py-4 border-b border-gray-100 last:border-0">
                  <img 
                    src={comment.avatar} 
                    alt={comment.user} 
                    className="h-10 w-10 rounded-full flex-shrink-0" 
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-900">{comment.user}</p>
                      <span className="text-xs text-gray-400">• {comment.time}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <FileUpload onAddFile={handleAddFile} />
            <div className="mt-8 space-y-4">
              {files.map((file) => (
                <div key={file.id} className="flex items-center justify-between group hover:bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 flex-shrink-0 flex items-center justify-center bg-gray-100 rounded-lg">
                      <img 
                        src={`/${file.type}.svg`} 
                        alt={file.type} 
                        className="h-6 w-6"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{file.name}</p>
                      <p className="text-xs text-gray-500">{file.size}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleDownloadFile(file.name)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => handleDeleteFile(file.id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}