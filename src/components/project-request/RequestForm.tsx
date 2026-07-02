/* eslint-disable react/no-unescaped-entities */
// src/components/RequestForm.tsx
'use client';

import React, { useState, useRef, FormEvent } from 'react';
import {
	Send,
	Upload,
	X,
	CheckCircle,
	AlertCircle,
	Loader2,
	FileText,
	Users,
	Lightbulb,
	TrendingUp,
	Target,
	Building2,
	Mail,
} from 'lucide-react';

// List of Heirs Holdings Subsidiaries
const SUBSIDIARIES = [
	{ value: 'heirs-holdings', label: 'Heirs Holdings' },
	{ value: 'heirs-insurance', label: 'Heirs Insurance' },
	{ value: 'heirs-life', label: 'Heirs Life Assurance' },
	{ value: 'heirs-oil-gas', label: 'Heirs Oil & Gas' },
	{ value: 'heirs-energies', label: 'Heirs Energies' },
	{ value: 'heirs-agric', label: 'Heirs Agric' },
	{ value: 'heirs-real-estate', label: 'Heirs Real Estate' },
	{ value: 'heirs-investments', label: 'Heirs Investments' },
	{ value: 'redtech', label: 'RedTech' },
	{ value: 'avon-hmo', label: 'Avon HMO' },
	{ value: 'transcorp', label: 'Transcorp' },
	{ value: 'transcorp-power', label: 'Transcorp Power' },
	{ value: 'transcorp-hotels', label: 'Transcorp Hotels' },
	{ value: 'other', label: 'Other (please specify)' },
];

interface FormData {
	projectName: string;
	ideaName: string;
	initiative: string;
	problem: string;
	gaps: string;
	potentialRevenue: string;
	workEmail: string;
	subsidiary: string;
	otherSubsidiary: string;
}

interface FormErrors {
	projectName?: string;
	ideaName?: string;
	initiative?: string;
	problem?: string;
	gaps?: string;
	potentialRevenue?: string;
	workEmail?: string;
	subsidiary?: string;
	attachments?: string;
}

export default function RequestForm() {
	const [formData, setFormData] = useState<FormData>({
		projectName: '',
		ideaName: '',
		initiative: '',
		problem: '',
		gaps: '',
		potentialRevenue: '',
		workEmail: '',
		subsidiary: '',
		otherSubsidiary: '',
	});

	const [errors, setErrors] = useState<FormErrors>({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isSuccess, setIsSuccess] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [attachments, setAttachments] = useState<File[]>([]);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const handleChange = (
		e: React.ChangeEvent<
			HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
		>,
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
		// Clear error for this field when user types
		if (errors[name as keyof FormErrors]) {
			setErrors((prev) => ({ ...prev, [name]: undefined }));
		}
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		if (files) {
			const fileArray = Array.from(files);
			// Validate file size (max 10MB each)
			const invalidFiles = fileArray.filter(
				(file) => file.size > 10 * 1024 * 1024,
			);
			if (invalidFiles.length > 0) {
				setErrors((prev) => ({
					...prev,
					attachments: 'Each file must be less than 10MB',
				}));
				return;
			}
			setAttachments((prev) => [...prev, ...fileArray]);
			setErrors((prev) => ({ ...prev, attachments: undefined }));
		}
	};

	const removeAttachment = (index: number) => {
		setAttachments((prev) => prev.filter((_, i) => i !== index));
	};

	const validateForm = (): boolean => {
		const newErrors: FormErrors = {};

		if (!formData.projectName.trim()) {
			newErrors.projectName = 'Project name is required';
		}

		if (!formData.ideaName.trim()) {
			newErrors.ideaName = 'Idea name is required';
		}

		if (!formData.initiative.trim()) {
			newErrors.initiative = 'Your initiative is required';
		}

		if (!formData.problem.trim()) {
			newErrors.problem = 'Problem statement is required';
		} else if (formData.problem.length < 20) {
			newErrors.problem = 'Please provide more detail (at least 20 characters)';
		}

		if (!formData.gaps.trim()) {
			newErrors.gaps = 'Gaps to close is required';
		}

		if (!formData.potentialRevenue.trim()) {
			newErrors.potentialRevenue = 'Potential revenue is required';
		} else if (isNaN(Number(formData.potentialRevenue))) {
			newErrors.potentialRevenue = 'Please enter a valid number';
		}

		if (!formData.workEmail.trim()) {
			newErrors.workEmail = 'Work email is required';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail)) {
			newErrors.workEmail = 'Please enter a valid email address';
		}

		if (!formData.subsidiary) {
			newErrors.subsidiary = 'Please select your subsidiary';
		}

		// If "Other" is selected, validate that they specified the subsidiary name
		if (formData.subsidiary === 'other' && !formData.otherSubsidiary.trim()) {
			newErrors.subsidiary = 'Please specify your subsidiary name';
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setSubmitError(null);

		if (!validateForm()) {
			// Scroll to first error
			const firstError = document.querySelector('.error-text');
			if (firstError) {
				firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
			}
			return;
		}

		setIsSubmitting(true);

		try {
			// Prepare form data for submission
			const formDataToSend = new FormData();
			formDataToSend.append('projectName', formData.projectName);
			formDataToSend.append('ideaName', formData.ideaName);
			formDataToSend.append('initiative', formData.initiative);
			formDataToSend.append('problem', formData.problem);
			formDataToSend.append('gaps', formData.gaps);
			formDataToSend.append('potentialRevenue', formData.potentialRevenue);
			formDataToSend.append('workEmail', formData.workEmail);

			// Get the actual subsidiary name
			let subsidiaryName = formData.subsidiary;
			if (formData.subsidiary === 'other') {
				subsidiaryName = formData.otherSubsidiary;
			} else {
				const selected = SUBSIDIARIES.find(
					(s) => s.value === formData.subsidiary,
				);
				subsidiaryName = selected ? selected.label : formData.subsidiary;
			}
			formDataToSend.append('subsidiary', subsidiaryName);

			attachments.forEach((file) => {
				formDataToSend.append('attachments', file);
			});

			// Uncomment this when you have a real API endpoint
			/*
			const response = await fetch('/api/project-request', {
				method: 'POST',
				body: formDataToSend,
			});

			if (!response.ok) {
				throw new Error('Failed to submit request');
			}
			*/

			// Simulate API call (replace with actual endpoint)
			await new Promise((resolve) => setTimeout(resolve, 2000));

			setIsSuccess(true);
		} catch (error) {
			setSubmitError(
				error instanceof Error
					? error.message
					: 'Something went wrong. Please try again.',
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleReset = () => {
		setFormData({
			projectName: '',
			ideaName: '',
			initiative: '',
			problem: '',
			gaps: '',
			potentialRevenue: '',
			workEmail: '',
			subsidiary: '',
			otherSubsidiary: '',
		});
		setAttachments([]);
		setErrors({});
		setIsSuccess(false);
		setSubmitError(null);
		if (fileInputRef.current) {
			fileInputRef.current.value = '';
		}
	};

	// Success state
	if (isSuccess) {
		return (
			<div className='min-h-screen flex items-center justify-center p-4'>
				<div className='bg-white rounded-3xl shadow-2xl p-8 md:p-12 max-w-2xl w-full text-center animate-in fade-in zoom-in-95 duration-500'>
					<div className='w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6'>
						<CheckCircle className='w-10 h-10 text-green-600' />
					</div>
					<h2 className='text-3xl font-bold text-gray-900 mb-3'>
						Request Submitted! 🎉
					</h2>
					<p className='text-gray-600 mb-2'>
						Your project request has been successfully submitted.
					</p>
					<p className='text-gray-500 text-sm mb-8'>
						A confirmation email has been sent to{' '}
						<strong>{formData.workEmail}</strong>
					</p>
					<button
						onClick={handleReset}
						className='px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-200'
					>
						Submit Another Request
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen py-8 px-4 sm:px-6 lg:px-8'>
			<div className='max-w-4xl mx-auto'>
				{/* Header */}
				<div className='text-center mb-10'>
					<div className='inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4'>
						<FileText className='w-8 h-8 text-blue-600' />
					</div>
					<h1 className='text-3xl md:text-4xl font-bold text-gray-900 mb-3'>
						Submit a Project Request
					</h1>
					<p className='text-gray-600 max-w-2xl mx-auto'>
						Have an idea or initiative? Submit your project request for review
						and approval. All fields marked with{' '}
						<span className='text-red-500'>*</span> are required.
					</p>
				</div>

				{/* Form Card */}
				<div className='bg-white rounded-3xl shadow-xl p-6 md:p-10 border border-gray-100'>
					<form
						onSubmit={handleSubmit}
						className='space-y-8'
					>
						{/* Project Name */}
						<div className='space-y-2'>
							<label
								htmlFor='projectName'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<Target className='w-4 h-4 text-blue-500' />
								Project Name <span className='text-red-500'>*</span>
							</label>
							<input
								type='text'
								id='projectName'
								name='projectName'
								value={formData.projectName}
								onChange={handleChange}
								placeholder='e.g., Customer Onboarding Automation'
								className={`w-full px-4 py-3 border ${errors.projectName ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none`}
							/>
							{errors.projectName && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.projectName}
								</p>
							)}
						</div>

						{/* Idea Name */}
						<div className='space-y-2'>
							<label
								htmlFor='ideaName'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<Lightbulb className='w-4 h-4 text-yellow-500' />
								Name of Idea <span className='text-red-500'>*</span>
							</label>
							<input
								type='text'
								id='ideaName'
								name='ideaName'
								value={formData.ideaName}
								onChange={handleChange}
								placeholder='e.g., AI-Powered Customer Support'
								className={`w-full px-4 py-3 border ${errors.ideaName ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none`}
							/>
							{errors.ideaName && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.ideaName}
								</p>
							)}
						</div>

						{/* Your Initiative */}
						<div className='space-y-2'>
							<label
								htmlFor='initiative'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<Users className='w-4 h-4 text-purple-500' />
								Your Initiative <span className='text-red-500'>*</span>
							</label>
							<textarea
								id='initiative'
								name='initiative'
								value={formData.initiative}
								onChange={handleChange}
								rows={3}
								placeholder='Describe your initiative or the action you want to take...'
								className={`w-full px-4 py-3 border ${errors.initiative ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-y`}
							/>
							{errors.initiative && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.initiative}
								</p>
							)}
						</div>

						{/* Problem Statement */}
						<div className='space-y-2'>
							<label
								htmlFor='problem'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<AlertCircle className='w-4 h-4 text-red-500' />
								What problem are you having?{' '}
								<span className='text-red-500'>*</span>
							</label>
							<textarea
								id='problem'
								name='problem'
								value={formData.problem}
								onChange={handleChange}
								rows={4}
								placeholder="Describe the problem you're facing in detail..."
								className={`w-full px-4 py-3 border ${errors.problem ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-y`}
							/>
							{errors.problem && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.problem}
								</p>
							)}
						</div>

						{/* Gaps to Close */}
						<div className='space-y-2'>
							<label
								htmlFor='gaps'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<Target className='w-4 h-4 text-blue-500' />
								What gaps can be closed? <span className='text-red-500'>*</span>
							</label>
							<textarea
								id='gaps'
								name='gaps'
								value={formData.gaps}
								onChange={handleChange}
								rows={3}
								placeholder='Identify the gaps this project will address...'
								className={`w-full px-4 py-3 border ${errors.gaps ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-y`}
							/>
							{errors.gaps && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.gaps}
								</p>
							)}
						</div>

						{/* Potential Revenue */}
						<div className='space-y-2'>
							<label
								htmlFor='potentialRevenue'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<TrendingUp className='w-4 h-4 text-green-500' />
								Potential Revenue (in NGN){' '}
								<span className='text-red-500'>*</span>
							</label>
							<input
								type='text'
								id='potentialRevenue'
								name='potentialRevenue'
								value={formData.potentialRevenue}
								onChange={handleChange}
								placeholder='e.g., 5000000'
								className={`w-full px-4 py-3 border ${errors.potentialRevenue ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none`}
							/>
							{errors.potentialRevenue && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.potentialRevenue}
								</p>
							)}
						</div>

						{/* Work Email */}
						<div className='space-y-2'>
							<label
								htmlFor='workEmail'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<Mail className='w-4 h-4 text-indigo-500' />
								Work Email <span className='text-red-500'>*</span>
							</label>
							<input
								type='email'
								id='workEmail'
								name='workEmail'
								value={formData.workEmail}
								onChange={handleChange}
								placeholder='e.g., onyekachi.ngwobia@redtechlimited.com'
								className={`w-full px-4 py-3 border ${errors.workEmail ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none`}
							/>
							{errors.workEmail && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.workEmail}
								</p>
							)}
							<p className='text-xs text-gray-400'>
								We'll send the confirmation email to this address.
							</p>
						</div>

						{/* Subsidiary Selection */}
						<div className='space-y-2'>
							<label
								htmlFor='subsidiary'
								className='flex items-center gap-2 text-sm font-semibold text-gray-700'
							>
								<Building2 className='w-4 h-4 text-emerald-500' />
								Which subsidiary are you from?{' '}
								<span className='text-red-500'>*</span>
							</label>
							<select
								id='subsidiary'
								name='subsidiary'
								value={formData.subsidiary}
								onChange={handleChange}
								className={`w-full px-4 py-3 border ${errors.subsidiary ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none bg-white`}
							>
								<option value=''>Select your subsidiary...</option>
								{SUBSIDIARIES.map((sub) => (
									<option
										key={sub.value}
										value={sub.value}
									>
										{sub.label}
									</option>
								))}
							</select>
							{errors.subsidiary && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.subsidiary}
								</p>
							)}
						</div>

						{/* Other Subsidiary Input - shows only when "Other" is selected */}
						{formData.subsidiary === 'other' && (
							<div className='space-y-2 animate-in fade-in slide-in-from-top-2 duration-200'>
								<label
									htmlFor='otherSubsidiary'
									className='flex items-center gap-2 text-sm font-semibold text-gray-700'
								>
									<Building2 className='w-4 h-4 text-emerald-500' />
									Please specify your subsidiary{' '}
									<span className='text-red-500'>*</span>
								</label>
								<input
									type='text'
									id='otherSubsidiary'
									name='otherSubsidiary'
									value={formData.otherSubsidiary}
									onChange={handleChange}
									placeholder='e.g., Heirs Towers Limited'
									className={`w-full px-4 py-3 border ${errors.subsidiary ? 'border-red-500' : 'border-gray-300'} rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none`}
								/>
							</div>
						)}

						{/* File Attachments */}
						<div className='space-y-2'>
							<label className='flex items-center gap-2 text-sm font-semibold text-gray-700'>
								<Upload className='w-4 h-4 text-gray-500' />
								Attachments (Optional)
								<span className='text-xs text-gray-400 font-normal'>
									(Max 10MB per file)
								</span>
							</label>
							<div className='relative'>
								<div
									className='border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-500 transition-all cursor-pointer bg-gray-50 hover:bg-gray-100'
									onClick={() => fileInputRef.current?.click()}
								>
									<Upload className='w-8 h-8 text-gray-400 mx-auto mb-2' />
									<p className='text-sm text-gray-600'>
										Click or drag files to upload
									</p>
									<p className='text-xs text-gray-400 mt-1'>
										PDF, DOC, DOCX, XLS, XLSX, PNG, JPG (Max 10MB)
									</p>
								</div>
								<input
									type='file'
									ref={fileInputRef}
									onChange={handleFileChange}
									className='hidden'
									multiple
									accept='.pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg'
								/>
							</div>
							{errors.attachments && (
								<p className='text-sm text-red-500 error-text flex items-center gap-1'>
									<AlertCircle className='w-4 h-4' /> {errors.attachments}
								</p>
							)}

							{/* File List */}
							{attachments.length > 0 && (
								<div className='mt-3 space-y-2'>
									{attachments.map((file, index) => (
										<div
											key={index}
											className='flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2 border border-gray-200'
										>
											<div className='flex items-center gap-3 truncate'>
												<FileText className='w-4 h-4 text-blue-500 flex-shrink-0' />
												<span className='text-sm text-gray-700 truncate'>
													{file.name}
												</span>
												<span className='text-xs text-gray-400'>
													{(file.size / 1024 / 1024).toFixed(2)} MB
												</span>
											</div>
											<button
												type='button'
												onClick={() => removeAttachment(index)}
												className='p-1 hover:bg-gray-200 rounded-full transition-colors'
											>
												<X className='w-4 h-4 text-red-500' />
											</button>
										</div>
									))}
								</div>
							)}
						</div>

						{/* Submit Error */}
						{submitError && (
							<div className='p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3'>
								<AlertCircle className='w-5 h-5 text-red-500 flex-shrink-0 mt-0.5' />
								<p className='text-sm text-red-600'>{submitError}</p>
							</div>
						)}

						{/* Submit Buttons */}
						<div className='flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100'>
							<button
								type='submit'
								disabled={isSubmitting}
								className='flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2'
							>
								{isSubmitting ? (
									<>
										<Loader2 className='w-5 h-5 animate-spin' />
										Submitting...
									</>
								) : (
									<>
										<Send className='w-5 h-5' />
										Submit Request
									</>
								)}
							</button>
							<button
								type='button'
								onClick={handleReset}
								className='px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all'
							>
								Clear Form
							</button>
						</div>
					</form>
				</div>

				{/* Footer */}
				<div className='text-center mt-8 text-sm text-gray-400'>
					<p>
						All submissions are confidential and will be reviewed within 48
						hours.
					</p>
				</div>
			</div>
		</div>
	);
}