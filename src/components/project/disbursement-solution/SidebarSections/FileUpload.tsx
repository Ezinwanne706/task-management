/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useRef, useState } from 'react';
import { Upload, X, FileUp, AlertCircle } from 'lucide-react';

interface FileUploadProps {
	onAddFile: (file: File) => void;
}

// FIXED: Define allowed file types
const ALLOWED_EXTENSIONS = [
	'.pdf',
	'.doc',
	'.docx',
	'.fig',
	'.sketch',
	'.xd',
	'.psd',
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function FileUpload({ onAddFile }: FileUploadProps) {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [dragActive, setDragActive] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// FIXED: Validate file
	const isValidFile = (file: File): boolean => {
		// Check for HTML files
		if (
			file.type === 'text/html' ||
			file.name.endsWith('.html') ||
			file.name.endsWith('.htm')
		) {
			setError('HTML files are not allowed for security reasons');
			return false;
		}

		// Check extension
		const extension = '.' + file.name.split('.').pop()?.toLowerCase();
		if (!ALLOWED_EXTENSIONS.includes(extension as any)) {
			setError(
				`File type not allowed. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`,
			);
			return false;
		}

		// Check size
		if (file.size > MAX_FILE_SIZE) {
			setError(`File size exceeds 10MB limit`);
			return false;
		}

		return true;
	};

	const handleFileSelect = (files: FileList | null) => {
		if (!files || files.length === 0) return;

		setError(null);
		const file = files[0];

		if (!isValidFile(file)) {
			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
			return;
		}

		setUploading(true);

		// Simulate upload process
		setTimeout(() => {
			onAddFile(file);
			setUploading(false);
			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
		}, 1000);
	};

	const handleDrag = (e: React.DragEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (e.type === 'dragenter' || e.type === 'dragover') {
			setDragActive(true);
		} else if (e.type === 'dragleave') {
			setDragActive(false);
		}
	};

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault();
		e.stopPropagation();
		setDragActive(false);
		setError(null);

		if (e.dataTransfer.files && e.dataTransfer.files[0]) {
			handleFileSelect(e.dataTransfer.files);
		}
	};

	return (
		<div className='mb-6'>
			{error && (
				<div className='mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm'>
					<AlertCircle size={16} />
					<span>{error}</span>
					<button
						onClick={() => setError(null)}
						className='ml-auto text-red-500 hover:text-red-700'
					>
						<X size={14} />
					</button>
				</div>
			)}

			<input
				ref={fileInputRef}
				type='file'
				className='hidden'
				onChange={(e) => handleFileSelect(e.target.files)}
				accept={ALLOWED_EXTENSIONS.join(',')}
			/>

			<div
				className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
				onDragEnter={handleDrag}
				onDragLeave={handleDrag}
				onDragOver={handleDrag}
				onDrop={handleDrop}
			>
				{uploading ? (
					<div className='flex flex-col items-center'>
						<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4'></div>
						<p className='text-sm text-gray-600'>Uploading...</p>
					</div>
				) : (
					<>
						<div className='flex flex-col items-center'>
							<div className='h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mb-4'>
								<Upload className='h-8 w-8 text-blue-600' />
							</div>
							<h4 className='text-sm font-semibold text-gray-900 mb-2'>
								Drop your files here or browse
							</h4>
							<p className='text-xs text-gray-500 mb-6'>
								Supports: {ALLOWED_EXTENSIONS.join(', ').toUpperCase()}
							</p>
							<p className='text-xs text-red-500 mb-4'>
								⚠️ HTML/JavaScript files are blocked
							</p>
							<button
								type='button'
								onClick={() => fileInputRef.current?.click()}
								className='px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2'
							>
								<FileUp size={16} />
								Choose File
							</button>
						</div>
					</>
				)}
			</div>
		</div>
	);
}
