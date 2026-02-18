'use client';

import { useState, useRef } from 'react';
import { Download, Upload, X, Plus } from 'lucide-react';
import Image from 'next/image';
import HydrationSafeButton from '@/components/ui/HydrationSafeButton';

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
				name:
					file.name.length > 20
						? file.name.substring(0, 17) + '...'
						: file.name,
				size: `${(file.size / 1024).toFixed(0)} KB`,
				type: file.type.includes('pdf')
					? 'pdf'
					: file.name.includes('.fig') || file.name.includes('figma')
						? 'figma'
						: 'doc',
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

	const handleDownload = (fileName: string) => {
		console.log('Downloading:', fileName);
		alert(`Downloading ${fileName}`);
	};

	const handleDelete = (fileId: number) => {
		if (window.confirm('Are you sure you want to delete this file?')) {
			setFiles(files.filter((file) => file.id !== fileId));
		}
	};

	return (
		<div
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
								{/* Download button */}
								<HydrationSafeButton
									onClick={() => handleDownload(file.name)}
									className='p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded'
									title='Download'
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
				onClick={() => setShowAddFile(!showAddFile)}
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
						accept='.pdf,.doc,.docx,.fig,.sketch,.xd'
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
									PDF, DOC, FIG, SKETCH, XD (Max 10MB)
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