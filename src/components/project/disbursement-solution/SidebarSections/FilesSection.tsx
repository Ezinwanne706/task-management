"use client";

import { useState, useRef, useEffect } from "react";
import {
  Download,
  Upload,
  X,
  Plus,
  AlertCircle,
  Loader2,
  FileText,
} from "lucide-react";
import { useUser } from "@/context/UserContext";
import { useToast } from "@/components/ui/toast";
import { uploadProjectFiles } from "@/actions/fileUploads/uploadFile";
import { getProjectFiles } from "@/actions/fileUploads/getFile";
import { getProjectFilesUploaded } from "@/actions/fileUploads/getFileUpload";
import { deleteProjectFile } from "@/actions/fileUploads/deleteFile";

interface FileItem {
  id: string;
  fileName: string;
  fileUrl: string;
  projectId: string;
}

export default function FilesSection({
  projectId,
  hideHeader = false,
}: {
  projectId: string;
  hideHeader?: boolean;
}) {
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

  const extractFileName = (path: string): string => {
    if (!path) return "Unnamed File";
    const base = path.split("/").pop() || "";
    return base.includes("_") ? base.split("_").slice(1).join("_") : base;
  };

  const fetchFiles = async () => {
    if (!projectId) return;
    setIsLoadingFiles(true);
    try {
      const res = (await getProjectFiles(projectId)) as any;
      if (res && res.success) {
        const normalized = (res.data || []).map((f: any) => {
          const path = f.fileUrl || f.filePath || "";
          return {
            id: f.id,
            fileUrl: path,
            projectId: f.projectId,
            fileName: f.fileName || extractFileName(path),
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

  const handleDownload = async (fileId: string, currentName: string) => {
    setDownloadingId(fileId);
    try {
      const res = await getProjectFilesUploaded(fileId);
      if (res && res.success && res.data?.filePath) {
        const downloadUrl = res.data.filePath;
        const finalName = extractFileName(downloadUrl) || currentName;
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.setAttribute("target", "_blank");
        link.setAttribute("download", finalName);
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
      const res = (await uploadProjectFiles(
        projectId,
        currentUserId,
        fileList[0],
      )) as any;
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
    setDeletingId(fileId);
    try {
      const res = (await deleteProjectFile(fileId)) as any;
      if (res.success) {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
      }
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoadingFiles && !hasLoadedInitially) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[var(--pt-text)]">
        <Loader2
          className="mb-2 animate-spin text-[var(--pt-muted)]"
          size={32}
        />
        <p className="text-center text-[10px] font-bold tracking-widest text-[var(--pt-muted)] uppercase">
          Syncing Documents...
        </p>
      </div>
    );
  }

  return (
    <div
      className={`text-[var(--pt-text)] ${
        hideHeader ? "py-0" : "border-t border-[var(--pt-border)] py-8"
      }`}
    >
      {!hideHeader && (
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-xl font-bold text-[var(--pt-text)]">Files</h3>
          <div className="flex items-center gap-3">
            {files.length > 0 && (
              <span className="text-[10px] font-bold text-[var(--pt-muted)] uppercase">
                {files.length} Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowAddFile(!showAddFile)}
              className={`rounded-sm p-1.5 shadow-sm transition-all duration-300 ${
                showAddFile ? "rotate-45" : ""
              } bg-[var(--pt-surface-hover)] text-[var(--pt-text)] hover:opacity-90`}
            >
              <Plus size={18} />
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={18} />
          <span className="flex-1 font-medium">{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="rounded-lg p-1 hover:bg-red-100 dark:hover:bg-red-950/40"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {showAddFile && (
        <div className="mb-6 rounded-[28px] border border-[var(--pt-border)] bg-[var(--pt-surface)] p-2 shadow-sm duration-200 animate-in fade-in slide-in-from-top-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />
          <div
            className={`cursor-pointer rounded-[24px] border-2 border-dashed p-8 text-center transition-colors ${
              dragActive
                ? "border-[var(--pt-accent)] bg-[var(--pt-accent-soft)]"
                : "border-[var(--pt-border)] hover:border-[var(--pt-accent)]"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFileSelect(e.dataTransfer.files);
            }}
            onClick={() => !uploading && fileInputRef.current?.click()}
          >
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2
                  className="animate-spin text-[var(--pt-accent)]"
                  size={20}
                />
                <p className="text-xs font-bold text-[var(--pt-muted)]">
                  Uploading...
                </p>
              </div>
            ) : (
              <>
                <Upload
                  className="mx-auto mb-2 text-[var(--pt-muted)]"
                  size={24}
                />
                <p className="text-xs font-bold text-[var(--pt-text)]">
                  Click or drop to upload
                </p>
              </>
            )}
          </div>
        </div>
      )}

      <div className="mb-6">
        {files.length > 0 ? (
          <div className="flex flex-col">
            {files.map((file, index) => (
              <div
                key={file.id}
                className={`flex items-center justify-between py-3 ${
                  index !== files.length - 1
                    ? "border-b border-[var(--pt-border)]"
                    : ""
                }`}
              >
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--pt-surface-hover)]">
                    <FileText className="text-[var(--pt-muted)]" size={20} />
                  </div>
                  <div className="overflow-hidden">
                    <p className="truncate text-[14px] font-bold text-[var(--pt-text)]">
                      {file.fileName}
                    </p>
                    <p className="text-[10px] font-black tracking-widest text-[var(--pt-muted)] uppercase">
                      {file.fileName.split(".").pop()}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 pl-4">
                  <button
                    type="button"
                    onClick={() => handleDownload(file.id, file.fileName)}
                    className="text-[var(--pt-muted)] transition-colors hover:text-[var(--pt-text)]"
                    disabled={downloadingId === file.id}
                  >
                    {downloadingId === file.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Download size={18} strokeWidth={1.5} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(file.id)}
                    className="text-[var(--pt-muted)] transition-colors hover:text-red-500"
                    disabled={deletingId === file.id}
                  >
                    {deletingId === file.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <X size={20} strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !showAddFile && (
            <div className="rounded-[32px] border-2 border-dashed border-[var(--pt-border)] bg-[var(--pt-surface-hover)]/50 py-10 text-center">
              <p className="text-[10px] font-bold tracking-widest text-[var(--pt-muted)] uppercase">
                No files attached
              </p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
