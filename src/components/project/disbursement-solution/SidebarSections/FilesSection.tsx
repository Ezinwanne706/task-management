// app/projects/disbursement-solution/components/SidebarSections/FilesSection.tsx
'use client';

import { useState, useRef } from 'react';
import { Download, Upload, X, FileUp } from 'lucide-react';
import Image from 'next/image';

interface FileItem {
  id: number;
  name: string;
  size: string;
  type: 'pdf' | 'figma' | 'doc' | string;
}

export default function FilesSection() {
  const [files, setFiles] = useState<FileItem[]>([
    { id: 1, name: 'Brand Guideline.pdf', size: '215 KB', type: 'pdf' },
    { id: 2, name: 'Disbursement Design...', size: '215 KB', type: 'figma' },
    { id: 3, name: 'Product Requirements...', size: '215 KB', type: 'doc' },
  ]);

  const [showAddFile, setShowAddFile] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mapping types to their specific icon assets
  const getIconData = (type: string) => {
    switch (type) {
      case 'pdf':
        return { src: '/pdf.svg', alt: 'PDF Document' };
      case 'figma':
        return { src: '/figma.svg', alt: 'Figma Design' };
      case 'doc':
        return { src: '/word.svg', alt: 'Word Document' };
      default:
        return { src: '/icons/default-file.svg', alt: 'File' };
    }
  };

  const handleFileSelect = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    
    const file = fileList[0];
    setUploading(true);
    
    // Simulate upload process
    setTimeout(() => {
      const newFile: FileItem = {
        id: files.length + 1,
        name: file.name.length > 20 ? file.name.substring(0, 17) + '...' : file.name,
        size: `${(file.size / 1024).toFixed(0)} KB`,
        type: file.type.includes('pdf') ? 'pdf' : 
              file.name.includes('.fig') || file.name.includes('figma') ? 'figma' : 
              'doc'
      };
      
      setFiles([...files, newFile]);
      setUploading(false);
      setShowAddFile(false);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }, 1000);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDownload = (fileName: string) => {
    console.log('Downloading:', fileName);
    alert(`Downloading ${fileName}`);
  };

  const handleDelete = (fileId: number) => {
    if (window.confirm('Are you sure you want to delete this file?')) {
      setFiles(files.filter(file => file.id !== fileId));
    }
  };

  return (
    <div className="py-8 border-t border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Files</h3>
        <button
          onClick={() => setShowAddFile(!showAddFile)}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          {showAddFile ? 'Cancel' : '+ Add File'}
        </button>
      </div>

      {/* Add File Panel */}
      {showAddFile && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
            accept=".pdf,.doc,.docx,.fig,.sketch,.xd"
          />
          
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-all ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-3"></div>
                <p className="text-sm text-gray-600">Uploading...</p>
              </div>
            ) : (
              <>
                <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-1">
                  <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  PDF, DOC, FIG, SKETCH, XD (Max 10MB)
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Files List */}
      <div className="space-y-5">
        {files.map((file) => {
          const icon = getIconData(file.type);
          
          return (
            <div key={file.id} className="flex items-center justify-between group hover:bg-gray-50 p-2 rounded-lg transition-colors">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="h-10 w-10 flex-shrink-0 flex items-center justify-center bg-gray-100 rounded-lg">
                  <Image
                    src={icon.src}
                    alt={icon.alt}
                    width={24}
                    height={24}
                    className="object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500 font-medium">{file.size}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleDownload(file.name)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
                  title="Download"
                >
                  <Download size={16} />
                </button>
                <button
                  onClick={() => handleDelete(file.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                  title="Delete"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {files.length === 0 && !showAddFile && (
        <div className="text-center py-8">
          <Upload className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">No files yet</p>
          <button
            onClick={() => setShowAddFile(true)}
            className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Add your first file
          </button>
        </div>
      )}
    </div>
  );
}