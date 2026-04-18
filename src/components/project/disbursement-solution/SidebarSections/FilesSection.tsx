'use client';

import { useState, useRef, useEffect } from 'react';
import { Download, Upload, X, Plus, AlertCircle, Loader2, FileText } from 'lucide-react';

// Context & Actions
import { useUser } from '@/context/UserContext';
import { useToast } from '@/components/ui/toast';
import { uploadProjectFiles } from '@/actions/fileUploads/uploadFile'; 
import { getProjectFiles } from '@/actions/fileUploads/getFile'; 
import { getProjectFilesUploaded } from '@/actions/fileUploads/getFileUpload'; 
import { deleteProjectFile } from '@/actions/fileUploads/deleteFile';

interface FileItem {
    id: string;
    fileName: string;
    fileUrl: string;
    projectId: string;
}

export default function FilesSection({ projectId, hideHeader = false }: { projectId: string; hideHeader?: boolean }) {
    const { realUser } = useUser(); 
    const { showToast } = useToast();
    
    const [files, setFiles] = useState<FileItem[]>([]);
    const [hasLoadedInitially, setHasLoadedInitially] = useState(false);
    const [isLoadingFiles, setIsLoadingFiles] = useState(true);
    const [showAddFile, setShowAddFile] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [downloadingId, setDownloadingId] = useState<string | null>(null); 
    const [dragActive, setDragActive] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Helper to extract clean filename from S3 path
    const extractFileName = (path: string): string => {
        if (!path) return "Unnamed File";
        const base = path.split('/').pop() || "";
        // Removes UUID prefix (e.g., "uuid_FileName.jpg" -> "FileName.jpg")
        return base.includes('_') ? base.split('_').slice(1).join('_') : base;
    };

    // 1. GET ALL FILES IN PROJECT
    const fetchFiles = async () => {
        if (!projectId) return;
        setIsLoadingFiles(true);
        try {
            const res = await getProjectFiles(projectId) as any;
            if (res && res.success) {
                const normalized = (res.data || []).map((f: any) => {
                    const path = f.fileUrl || f.filePath || "";
                    return {
                        id: f.id,
                        fileUrl: path,
                        projectId: f.projectId,
                        fileName: f.fileName || extractFileName(path)
                    };
                });
                setFiles(normalized);
            }
        } catch (err) {
            setErrorMessage("Failed to load project files.");
        } finally {
            setIsLoadingFiles(false);
            setHasLoadedInitially(true);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, [projectId]);

    // 2. GET SPECIFIC FILE URL FOR DOWNLOAD
    const handleDownload = async (fileId: string, currentName: string) => {
        setDownloadingId(fileId);
        try {
            const res = await getProjectFilesUploaded(fileId);
            
            if (res && res.success && res.data?.filePath) {
                const downloadUrl = res.data.filePath;
                // Double check if the fetched path provides a better filename
                const finalName = extractFileName(downloadUrl) || currentName;

                const link = document.createElement('a');
                link.href = downloadUrl;
                link.setAttribute('target', '_blank');
                link.setAttribute('download', finalName); 
                
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                showToast(`Downloading ${finalName}`, "success");
            } else {
                showToast("Link expired or invalid", "error");
            }
        } catch (error) {
            showToast("Request failed", "error");
        } finally {
            setDownloadingId(null);
        }
    };

    const handleFileSelect = async (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return;
        const currentUserId = realUser?.userId;

        if (!currentUserId) {
            showToast("Please log in to upload", "error");
            return;
        }

        setUploading(true);
        try {
            const res = await uploadProjectFiles(projectId, currentUserId, fileList[0]) as any;
            if (res.success) {
                showToast("File uploaded", "success");
                setShowAddFile(false);
                fetchFiles();
            }
        } catch (err) {
            showToast("Upload failed", "error");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (fileId: string) => {
        if(!confirm("Delete this file?")) return;
        setDeletingId(fileId);
        try {
            const res = await deleteProjectFile(fileId) as any;
            if (res.success) {
                setFiles(prev => prev.filter(f => f.id !== fileId));
                showToast("File removed", "success");
            }
        } finally {
            setDeletingId(null);
        }
    };

    if (isLoadingFiles && !hasLoadedInitially) {
        return (
            <div className="py-20 flex flex-col items-center justify-center">
                <Loader2 className="animate-spin text-gray-300 mb-2" size={32} />
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">Syncing Documents...</p>
            </div>
        );
    }

    return (
        <div className={hideHeader ? 'py-0' : 'py-8 border-t border-gray-100'}>
            {!hideHeader && (
                <div className="flex justify-between items-center mb-6">
                    <h3 className='text-xl font-bold text-[#101828]'>Files</h3>
                    <div className="flex items-center gap-3">
                        {files.length > 0 && (
                            <span className="text-[10px] font-bold text-gray-400 uppercase">
                                {files.length} Saved
                            </span>
                        )}
                        <button 
                            onClick={() => setShowAddFile(!showAddFile)}
                            className={`p-1.5 rounded-sm transition-all duration-300 shadow-sm ${
                                showAddFile ? 'bg-gray-100 text-gray-500 rotate-45' : 'bg-gray-200 text-gray-500'
                            }`}
                        >
                            <Plus size={18} />
                        </button>
                    </div>
                </div>
            )}

            {errorMessage && (
                <div className='mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-700 text-sm'>
                    <AlertCircle size={18} />
                    <span className="flex-1 font-medium">{errorMessage}</span>
                    <button onClick={() => setErrorMessage(null)} className="p-1 hover:bg-red-100 rounded-lg"><X size={16} /></button>
                </div>
            )}

            {showAddFile && (
                <div className='mb-6 p-2 border border-gray-100 rounded-[28px] bg-white shadow-sm animate-in fade-in slide-in-from-top-2'>
                    <input ref={fileInputRef} type='file' className='hidden' onChange={(e) => handleFileSelect(e.target.files)} />
                    <div
                        className={`border-2 border-dashed rounded-[24px] p-8 text-center cursor-pointer transition-colors ${
                            dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-gray-200'
                        }`}
                        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFileSelect(e.dataTransfer.files); }}
                        onClick={() => !uploading && fileInputRef.current?.click()}
                    >
                        {uploading ? (
                             <div className="flex flex-col items-center gap-2">
                                <Loader2 className='animate-spin text-blue-600' size={20} />
                                <p className='text-xs font-bold text-gray-500'>Uploading...</p>
                            </div>
                        ) : (
                            <>
                                <Upload className='mx-auto text-gray-300 mb-2' size={24} />
                                <p className='text-xs font-bold text-gray-900'>Click or drop to upload</p>
                            </>
                        )}
                    </div>
                </div>
            )}

            <div className='mb-6'>
                {files.length > 0 ? (
                    <div className="flex flex-col">
                        {files.map((file, index) => (
                            <div key={file.id} className={`flex items-center justify-between py-4 group transition-all duration-200 ${index !== files.length - 1 ? 'border-b border-gray-100' : ''}`}>
                                <div className='flex items-center gap-4 overflow-hidden'>
                                    <FileText className="text-gray-300 stroke-[1.2] shrink-0" size={36} />
                                    <div className='overflow-hidden'>
                                        <p className='text-[15px] font-medium text-gray-700 truncate'>{file.fileName}</p>
                                        <p className='text-xs text-gray-400 uppercase font-semibold'>
                                            {file.fileName.split('.').pop()} Document
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button 
                                        onClick={() => handleDownload(file.id, file.fileName)} 
                                        className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
                                        disabled={downloadingId === file.id}
                                    >
                                        {downloadingId === file.id ? <Loader2 size={20} className="animate-spin text-blue-600" /> : <Download size={20} strokeWidth={1.5} />}
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(file.id)} 
                                        className={`p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity ${deletingId === file.id ? 'opacity-100' : ''}`}
                                    >
                                        {deletingId === file.id ? <Loader2 size={18} className="animate-spin" /> : <X size={20} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : !showAddFile && (
                    <div className='text-center py-10 bg-gray-50/50 rounded-[32px] border-2 border-dashed border-gray-100'>
                        <p className='text-[10px] text-gray-400 font-bold uppercase tracking-widest'>No files attached</p>
                    </div>
                )}
            </div>
        </div>
    );
}