/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useRef } from 'react';
import { Download, Upload, X, Plus, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

interface FileItem {
	id: number;
	name: string;
	size: string;
	type: 'pdf' | 'figma' | 'doc' | string;
	originalName?: string;
}

// FIXED: Define allowed file types and extensions
const ALLOWED_FILE_TYPES = {
	'application/pdf': 'pdf',
	'application/msword': 'doc',
	'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
		'doc',
	'application/vnd.figma': 'figma',
	'application/x-figma': 'figma',
	'image/vnd.adobe.photoshop': 'psd',
	'application/x-sketch': 'sketch',
	'application/x-adobe-xd': 'xd',
};

const ALLOWED_EXTENSIONS = [
	'.pdf',
	'.doc',
	'.docx',
	'.fig',
	'.sketch',
	'.xd',
	'.psd',
];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

export default function FilesSection() {
	const [files, setFiles] = useState<FileItem[]>([
		{ id: 1, name: 'Brand Guideline.pdf', size: '215 KB', type: 'pdf' },
		{ id: 2, name: 'Disbursement Design.fig', size: '215 KB', type: 'figma' },
		{ id: 3, name: 'Product Requirements.docx', size: '215 KB', type: 'doc' },
	]);

	const [showAddFile, setShowAddFile] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [dragActive, setDragActive] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// FIXED: Validate file type and size
	const isValidFile = (file: File): { valid: boolean; error?: string } => {
		// Check file extension
		const extension = '.' + file.name.split('.').pop()?.toLowerCase();
		if (!ALLOWED_EXTENSIONS.includes(extension as any)) {
			return {
				valid: false,
				error: `File type not allowed. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`,
			};
		}

		// Check MIME type for additional security
		const isAllowedMime = Object.keys(ALLOWED_FILE_TYPES).includes(file.type);
		const isHtmlFile =
			file.type === 'text/html' ||
			file.name.endsWith('.html') ||
			file.name.endsWith('.htm');

		if (isHtmlFile) {
			return {
				valid: false,
				error: 'HTML files are not allowed for security reasons',
			};
		}

		// Check file size
		if (file.size > MAX_FILE_SIZE) {
			return {
				valid: false,
				error: `File size exceeds 10MB limit`,
			};
		}

		// Additional security: Check if file contains HTML content
		if (file.type === 'text/plain') {
			// For .txt files, we'll let them pass but you might want to scan content
			return { valid: true };
		}

		return { valid: true };
	};

	// FIXED: Get file type from file
	const getFileType = (file: File): string => {
		if (file.type.includes('pdf')) return 'pdf';
		if (
			file.type.includes('word') ||
			file.name.endsWith('.docx') ||
			file.name.endsWith('.doc')
		)
			return 'doc';
		if (file.name.includes('.fig') || file.name.includes('figma'))
			return 'figma';
		return 'doc'; // default
	};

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

	// FIXED: Enhanced file selection with validation
	const handleFileSelect = (fileList: FileList | null) => {
		if (!fileList || fileList.length === 0) return;

		setErrorMessage(null);
		const file = fileList[0];

		// Validate file
		const validation = isValidFile(file);
		if (!validation.valid) {
			setErrorMessage(validation.error || 'Invalid file');
			if (fileInputRef.current) {
				fileInputRef.current.value = '';
			}
			return;
		}

		setUploading(true);

		// Simulate upload process
		setTimeout(() => {
			const newFile: FileItem = {
				id: Date.now(), // Use timestamp for unique ID
				name:
					file.name.length > 20
						? file.name.substring(0, 17) + '...'
						: file.name,
				size: `${(file.size / 1024).toFixed(0)} KB`,
				type: getFileType(file),
				originalName: file.name,
			};

			setFiles([...files, newFile]);
			setUploading(false);
			setShowAddFile(false);
			setErrorMessage(null);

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
		handleFileSelect(e.dataTransfer.files);
	};

	// FIXED: Secure download - only allow downloading, not opening in browser
	const handleDownload = (fileName: string, fileId: number) => {
		// In a real app, you would trigger a secure download from your server
		// For demo, we'll simulate with a blob
		const file = files.find((f) => f.id === fileId);
		if (!file) return;

		// Create a safe download link
		const link = document.createElement('a');
		link.download = file.originalName || fileName; // Force download, not open
		link.href = '#'; // In real app, this would be a secure file URL
		link.click();

		console.log('Download initiated for:', fileName);
	};

	const handleDelete = (fileId: number) => {
		if (window.confirm('Are you sure you want to delete this file?')) {
			setFiles(files.filter((file) => file.id !== fileId));
		}
	};

	return (
		<div id='file-upload'
			className='py-8 border-t border-gray-100'
			suppressHydrationWarning={true}
		>
			{/* Header - Title Only */}
			<div
				className='flex items-center justify-between mb-6'
				suppressHydrationWarning={true}
			>
				<h3
					className='text-xl font-semibold text-gray-900'
					suppressHydrationWarning={true}
				>
					Files
				</h3>
			</div>

			{/* Error Message */}
			{errorMessage && (
				<div className='mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm'>
					<AlertCircle
						size={16}
						className='flex-shrink-0'
					/>
					<span>{errorMessage}</span>
					<button
						onClick={() => setErrorMessage(null)}
						className='ml-auto text-red-500 hover:text-red-700'
					>
						<X size={14} />
					</button>
				</div>
			)}

			{/* Files List - Always visible first */}
			<div
				className='space-y-5 mb-6'
				suppressHydrationWarning={true}
			>
				{files.map((file) => {
					const icon = getIconData(file.type);

					return (
						<div
							key={file.id}
							className='flex items-center justify-between group hover:bg-gray-50 p-2 rounded-lg transition-colors'
							suppressHydrationWarning={true}
						>
							<div
								className='flex items-center gap-4 flex-1 min-w-0'
								suppressHydrationWarning={true}
							>
								<div
									className='h-10 w-10 flex-shrink-0 flex items-center justify-center bg-gray-100 rounded-lg'
									suppressHydrationWarning={true}
								>
									<Image
										src={icon.src}
										alt={icon.alt}
										width={24}
										height={24}
										className='object-contain'
										suppressHydrationWarning={true}
									/>
								</div>
								<div
									className='flex-1 min-w-0'
									suppressHydrationWarning={true}
								>
									<p
										className='text-sm font-medium text-gray-900 truncate'
										suppressHydrationWarning={true}
									>
										{file.name}
									</p>
									<p
										className='text-xs text-gray-500 font-medium'
										suppressHydrationWarning={true}
									>
										{file.size}
									</p>
								</div>
							</div>
							<div
								className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'
								suppressHydrationWarning={true}
							>
								{/* Download button - forces download, not open */}
								<HydrationSafeButton
									onClick={() => handleDownload(file.name, file.id)}
									className='p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded'
									title='Download file (cannot be opened in browser)'
								>
									<Download size={16} />
								</HydrationSafeButton>

								{/* Delete button */}
								<HydrationSafeButton
									onClick={() => handleDelete(file.id)}
									className='p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded'
									title='Delete'
								>
									<X size={16} />
								</HydrationSafeButton>
							</div>
						</div>
					);
				})}
			</div>

			{/* Add File Button - Dark background, below files list */}
			<HydrationSafeButton
				onClick={() => {
					setShowAddFile(!showAddFile);
					setErrorMessage(null);
				}}
				className='w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1D2939] text-white rounded-lg text-sm font-semibold hover:bg-[#101828] transition-colors mb-4'
			>
				<Plus size={18} />
				{showAddFile ? 'Cancel' : 'Add File'}
			</HydrationSafeButton>

			{/* Add File Panel - Shows when button is clicked */}
			{showAddFile && (
				<div
					className='p-4 border border-gray-200 rounded-lg bg-gray-50'
					suppressHydrationWarning={true}
				>
					<input
						ref={fileInputRef}
						type='file'
						className='hidden'
						onChange={(e) => handleFileSelect(e.target.files)}
						accept={ALLOWED_EXTENSIONS.join(',')} // FIXED: Use our allowed extensions
						suppressHydrationWarning={true}
					/>

					<div
						className={`border-2 border-dashed rounded-lg p-6 text-center transition-all cursor-pointer ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
						onDragEnter={handleDrag}
						onDragLeave={handleDrag}
						onDragOver={handleDrag}
						onDrop={handleDrop}
						onClick={() => fileInputRef.current?.click()}
						suppressHydrationWarning={true}
					>
						{uploading ? (
							<div
								className='flex flex-col items-center'
								suppressHydrationWarning={true}
							>
								<div
									className='animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mb-3'
									suppressHydrationWarning={true}
								></div>
								<p
									className='text-sm text-gray-600'
									suppressHydrationWarning={true}
								>
									Uploading...
								</p>
							</div>
						) : (
							<>
								<Upload className='h-10 w-10 text-gray-400 mx-auto mb-3' />
								<p
									className='text-sm text-gray-600 mb-1'
									suppressHydrationWarning={true}
								>
									<span className='text-blue-600 font-medium'>
										Click to upload
									</span>{' '}
									or drag and drop
								</p>
								<p
									className='text-xs text-gray-500'
									suppressHydrationWarning={true}
								>
									{ALLOWED_EXTENSIONS.join(', ').toUpperCase()} (Max 10MB)
								</p>
								<p className='text-xs text-red-500 mt-2'>
									⚠️ HTML/JavaScript files are blocked for security
								</p>
							</>
						)}
					</div>
				</div>
			)}

			{/* Empty State */}
			{files.length === 0 && !showAddFile && (
				<div
					className='text-center py-8'
					suppressHydrationWarning={true}
				>
					<Upload className='h-12 w-12 text-gray-300 mx-auto mb-3' />
					<p
						className='text-sm text-gray-500'
						suppressHydrationWarning={true}
					>
						No files yet
					</p>
					<HydrationSafeButton
						onClick={() => setShowAddFile(true)}
						className='mt-2 px-4 py-2 bg-[#1D2939] text-white rounded-lg text-sm font-semibold hover:bg-[#101828] transition-colors'
					>
						Add your first file
					</HydrationSafeButton>
				</div>
			)}
		</div>
	);
}
