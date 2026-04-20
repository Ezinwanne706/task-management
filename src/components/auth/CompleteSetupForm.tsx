/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/toast';

interface CompleteSetupFormProps {
	invitationCode?: string;
}

export default function CompleteSetupForm({
	invitationCode: propInvitationCode,
}: CompleteSetupFormProps) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { showToast } = useToast();

	// Get invitation code from URL or props
	const invitationCode = propInvitationCode || searchParams.get('code') || '';

	const [formData, setFormData] = useState({
		password: '',
		confirmPassword: '',
	});
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [isVerifying, setIsVerifying] = useState(true);
	const [error, setError] = useState('');

	// Verify invitation on page load
	useEffect(() => {
		if (invitationCode) {
			setIsVerifying(false);
		} else {
			setError(
				'No invitation code found. Please use the link from your email.',
			);
			setIsVerifying(false);
		}
	}, [invitationCode]);

	const handleCreateAccount = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		// Validate password
		if (formData.password !== formData.confirmPassword) {
			setError('Passwords do not match');
			return;
		}

		const passwordRegex =
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
		if (!passwordRegex.test(formData.password)) {
			setError(
				'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
			);
			return;
		}

		setIsLoading(true);

		try {
			const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
			if (!BASE_URL) throw new Error('API URL not configured');

			// CORRECT ENDPOINT from your curl example
			const endpoint = `${BASE_URL}/api/v1/Authentication/signup-staff`;
			console.log('📍 Endpoint:', endpoint);

			const payload = {
				invitationCode: invitationCode,
				password: formData.password,
				confirmPassword: formData.confirmPassword,
			};

			console.log('📦 Payload:', JSON.stringify(payload, null, 2));

			const response = await fetch(endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload),
			});

			const data = await response.json();
			console.log('📡 Response:', data);

			if (response.ok && data.status === true) {
				showToast(
					'Account created successfully! Redirecting to login...',
					'success',
				);

				// Redirect to login page after successful setup
				setTimeout(() => {
					router.push('/login');
				}, 2000);
			} else {
				throw new Error(data.message || 'Failed to create account');
			}
		} catch (err: any) {
			console.error('❌ Setup error:', err);
			setError(
				err.message || 'Failed to create account. Please contact support.',
			);
			showToast(err.message || 'Setup failed', 'error');
		} finally {
			setIsLoading(false);
		}
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
		setError('');
	};

	if (isVerifying) {
		return (
			<div className='flex justify-center items-center min-h-[400px]'>
				<div className='text-center'>
					<Loader2 className='animate-spin h-8 w-8 mx-auto mb-4 text-blue-600' />
					<p className='text-gray-600'>Verifying your invitation...</p>
				</div>
			</div>
		);
	}

	return (
		<div className='w-full max-w-md mx-auto'>
			<div className='text-center mb-8'>
				<h1 className='text-2xl font-bold text-gray-900'>
					Complete Your Setup
				</h1>
				<p className='text-gray-600 mt-2'>
					You've been invited! Please set your password to continue.
				</p>
			</div>

			<div className='bg-green-50 border border-green-200 rounded-xl p-4 mb-6'>
				<div className='flex items-center gap-2 text-green-700 mb-2'>
					<AlertCircle size={16} />
					<span className='font-medium'>Invitation Verified</span>
				</div>
				<p className='text-sm text-green-600'>
					Your invitation has been verified. Please set your password to
					continue.
				</p>
			</div>

			<form
				onSubmit={handleCreateAccount}
				className='space-y-6'
			>
				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>
						Password <span className='text-red-500'>*</span>
					</label>
					<div className='relative'>
						<input
							type={showPassword ? 'text' : 'password'}
							name='password'
							value={formData.password}
							onChange={handleChange}
							placeholder='Enter your password'
							className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10'
							required
							disabled={isLoading}
						/>
						<button
							type='button'
							onClick={() => setShowPassword(!showPassword)}
							className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'
						>
							{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
						</button>
					</div>
					<p className='text-xs text-gray-400 mt-1'>
						Minimum 8 characters with uppercase, lowercase, number, and special
						character
					</p>
				</div>

				<div>
					<label className='block text-sm font-medium text-gray-700 mb-1'>
						Confirm Password <span className='text-red-500'>*</span>
					</label>
					<div className='relative'>
						<input
							type={showConfirmPassword ? 'text' : 'password'}
							name='confirmPassword'
							value={formData.confirmPassword}
							onChange={handleChange}
							placeholder='Confirm your password'
							className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10'
							required
							disabled={isLoading}
						/>
						<button
							type='button'
							onClick={() => setShowConfirmPassword(!showConfirmPassword)}
							className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'
						>
							{showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
						</button>
					</div>
				</div>

				{error && (
					<div className='p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm'>
						{error}
					</div>
				)}

				<button
					type='submit'
					disabled={isLoading}
					className='w-full py-2.5 bg-black text-white rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2'
				>
					{isLoading ? <Loader2 className='animate-spin h-4 w-4' /> : null}
					{isLoading ? 'Creating Account...' : 'Create Account'}
				</button>

				<div className='text-center'>
					<a
						href='/login'
						className='text-sm text-blue-600 hover:underline'
					>
						Already have an account? Sign In
					</a>
				</div>
			</form>
		</div>
	);
}
