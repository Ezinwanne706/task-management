/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { sendEmailVerification } from '@/actions/auth/sendEmailVerification';
import { verifyEmail } from '@/actions/auth/verifyEmail';

type SetupStep = 'signup' | 'otp' | 'success';

export default function SignupForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { showToast } = useToast();

	const invitationCodeFromUrl = searchParams.get('code') || '';

	const [step, setStep] = useState<SetupStep>('signup');
	const [invitationCode, setInvitationCode] = useState(invitationCodeFromUrl);
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [confirmPassword, setConfirmPassword] = useState('');
	const [otp, setOtp] = useState(['', '', '', '', '', '']);
	const [isLoading, setIsLoading] = useState(false);
	const [passwordError, setPasswordError] = useState(false);
	const [showPass, setShowPass] = useState(false);
	const [showConfirmPass, setShowConfirmPass] = useState(false);
	const [generalError, setGeneralError] = useState('');
	const [otpError, setOtpError] = useState('');
	const [countdown, setCountdown] = useState(0);
	const [resendDisabled, setResendDisabled] = useState(false);
	const [debugInfo, setDebugInfo] = useState('');

	const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

	useEffect(() => {
		if (invitationCodeFromUrl) {
			setInvitationCode(invitationCodeFromUrl);
			console.log('📧 Invitation code from URL:', invitationCodeFromUrl);
		}
	}, [invitationCodeFromUrl]);

	useEffect(() => {
		if (step === 'otp' && inputRefs.current[0]) {
			inputRefs.current[0].focus();
		}
		console.log('🔄 Current step changed to:', step);
	}, [step]);

	useEffect(() => {
		if (countdown > 0) {
			const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
			return () => clearTimeout(timer);
		} else if (countdown === 0 && resendDisabled) {
			setResendDisabled(false);
		}
	}, [countdown, resendDisabled]);

	const handleSignUpSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setPasswordError(false);
		setGeneralError('');
		setDebugInfo('');

		console.log('🔍 FORM SUBMITTED');
		console.log('🔍 Invitation code:', invitationCode);

		if (!invitationCode.trim()) {
			setGeneralError('Invitation code is required');
			return;
		}

		if (password !== confirmPassword) {
			setPasswordError(true);
			showToast('Passwords do not match', 'error');
			return;
		}

		const passwordRegex =
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
		if (!passwordRegex.test(password)) {
			showToast(
				'Password must contain at least 8 characters, one uppercase, one lowercase, one number, and one special character',
				'error',
			);
			return;
		}

		setIsLoading(true);
		setDebugInfo('Calling API...');

		try {
			// Direct API call that worked in your test
			const BASE_URL = 'https://protrack-auth-service.staging.redpay.africa';
			const response = await fetch(
				`${BASE_URL}/api/v1/Authentication/signup-staff`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						invitationCode: invitationCode.trim(),
						password: password,
						confirmPassword: confirmPassword,
					}),
				},
			);

			const data = await response.json();
			console.log('📡 API Response:', data);
			setDebugInfo(`API Response: ${JSON.stringify(data)}`);

			if (data.status === true) {
				// Extract email from response message
				const userEmail = data.message;
				console.log('📧 Extracted email:', userEmail);
				setDebugInfo(`Email extracted: ${userEmail}`);

				if (userEmail && userEmail.includes('@')) {
					setEmail(userEmail);

					// Send OTP
					console.log('📡 Sending OTP to:', userEmail);
					const otpResponse = await sendEmailVerification(userEmail);
					console.log('📡 OTP Response:', otpResponse);
					setDebugInfo(`OTP Sent: ${otpResponse.status}`);

					// FORCE move to OTP step
					console.log('🔄 Moving to OTP step...');
					setStep('otp');
					setCountdown(60);
					setResendDisabled(true);
					showToast('Verification code sent to your email!', 'success');
				} else {
					throw new Error('Could not extract email from response');
				}
			} else {
				throw new Error(data.message || 'Signup failed');
			}
		} catch (err: any) {
			console.error('Signup error:', err);
			setGeneralError(err.message || 'Failed to create account');
			showToast(err.message || 'Signup failed', 'error');
		} finally {
			setIsLoading(false);
		}
	};

	const handleOtpChange = (value: string, index: number) => {
		if (!/^\d*$/.test(value)) return;

		const newOtp = [...otp];
		newOtp[index] = value.substring(value.length - 1);
		setOtp(newOtp);
		setOtpError('');

		if (value && index < 5) {
			inputRefs.current[index + 1]?.focus();
		}
	};

	const handleOtpKeyDown = (
		e: React.KeyboardEvent<HTMLInputElement>,
		index: number,
	) => {
		if (e.key === 'Backspace' && !otp[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handleResendOtp = async () => {
		if (resendDisabled) return;

		setIsLoading(true);
		try {
			const response = await sendEmailVerification(email);
			if (response.status) {
				setCountdown(60);
				setResendDisabled(true);
				setOtp(['', '', '', '', '', '']);
				showToast('New verification code sent!', 'success');
			} else {
				throw new Error(response.message || 'Failed to resend code');
			}
		} catch (err: any) {
			showToast(err.message || 'Failed to resend code', 'error');
		} finally {
			setIsLoading(false);
		}
	};

	const handleVerifyOtp = async () => {
		const otpCode = otp.join('');
		if (otpCode.length !== 6) {
			setOtpError('Please enter a valid 6-digit code');
			return;
		}

		setIsLoading(true);
		setOtpError('');

		try {
			const response = await verifyEmail(email, otpCode);

			console.log('📡 verifyEmail response:', response);

			if (response.status) {
				setStep('success');
				showToast('Email verified successfully!', 'success');

				setTimeout(() => {
					router.push('/login?verified=true');
				}, 3000);
			} else {
				throw new Error(response.message || 'Invalid verification code');
			}
		} catch (err: any) {
			setOtpError(err.message || 'Invalid verification code');
			showToast(err.message || 'Verification failed', 'error');
		} finally {
			setIsLoading(false);
		}
	};

	if (step === 'success') {
		return (
			<div className='min-h-screen flex items-center justify-center bg-white p-6'>
				<div className='w-full max-w-[440px] flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500'>
					<div className='mb-6 p-4 bg-green-100 rounded-full w-20 h-20 mx-auto flex items-center justify-center'>
						<CheckCircle2
							className='text-green-600'
							size={40}
						/>
					</div>
					<h1 className='text-[32px] font-black text-gray-900 mb-3'>
						Email Verified! 🎉
					</h1>
					<p className='text-gray-500 font-medium mb-4'>
						Your account has been successfully verified.
					</p>
					<p className='text-gray-400 text-sm mb-8'>
						Redirecting you to login...
					</p>
					<div className='w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto'></div>
				</div>
			</div>
		);
	}

	if (step === 'otp') {
		return (
			<div className='min-h-screen flex items-center justify-center bg-white p-6'>
				<div className='w-full max-w-[440px] flex flex-col items-center'>
					<div className='mb-8'>
						<Image
							src='/Protrack.svg'
							alt='ProTrack Logo'
							width={50}
							height={50}
							priority
						/>
					</div>

					<div className='w-full text-center'>
						<h1 className='text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3'>
							Verify Your Email
						</h1>
						<p className='text-gray-500 font-medium mb-8'>
							We've sent a verification code to <br />
							<span className='font-bold text-gray-900'>{email}</span>
						</p>

						{otpError && (
							<div className='mb-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-sm'>
								<AlertCircle size={16} />
								<span>{otpError}</span>
							</div>
						)}

						<div className='flex justify-center gap-2 mb-8'>
							{otp.map((digit, i) => (
								<input
									key={i}
									type='text'
									inputMode='numeric'
									maxLength={1}
									value={digit}
									ref={(el) => {
										inputRefs.current[i] = el;
									}}
									onChange={(e) => handleOtpChange(e.target.value, i)}
									onKeyDown={(e) => handleOtpKeyDown(e, i)}
									className={`w-14 h-14 rounded-2xl border-2 text-center text-2xl font-black transition-all outline-none
                    ${digit !== '' ? 'bg-gray-50 border-gray-900 text-gray-900' : 'border-gray-200 text-gray-900 focus:border-gray-900'}
                    ${otpError ? 'border-red-500 bg-red-50' : ''}`}
									disabled={isLoading}
									suppressHydrationWarning
								/>
							))}
						</div>

						<div className='mb-8'>
							<p className='text-sm font-bold text-gray-500'>
								Didn't receive the email?{' '}
								{resendDisabled ? (
									<span className='text-gray-400'>Resend in {countdown}s</span>
								) : (
									<button
										type='button'
										onClick={handleResendOtp}
										className='text-blue-600 hover:underline font-bold'
										suppressHydrationWarning
									>
										Click here to resend
									</button>
								)}
							</p>
						</div>

						<button
							onClick={handleVerifyOtp}
							disabled={isLoading || otp.some((v) => v === '')}
							className='w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50'
							suppressHydrationWarning
						>
							{isLoading ? (
								<>
									<Loader2
										className='animate-spin'
										size={20}
									/>{' '}
									Verifying...
								</>
							) : (
								'Verify Email'
							)}
						</button>

						<div className='mt-8 text-center'>
							<p className='text-gray-500 text-sm'>
								<Link
									href='/login'
									className='text-blue-600 font-bold hover:underline'
								>
									Back to Login
								</Link>
							</p>
						</div>
					</div>
				</div>
			</div>
		);
	}

	// Signup step
	return (
		<div className='min-h-screen flex items-center justify-center bg-white p-6 relative'>
			<div className='w-full max-w-[440px] flex flex-col items-center'>
				<div className='mb-8'>
					<Image
						src='/Protrack.svg'
						alt='ProTrack Logo'
						width={50}
						height={50}
						priority
					/>
				</div>

				<div className='w-full animate-in fade-in zoom-in-95 duration-500'>
					<div className='text-center mb-8'>
						<h1 className='text-[32px] font-black text-gray-900 tracking-tight leading-tight mb-3'>
							Complete Your Setup
						</h1>
						<p className='text-gray-500 font-medium'>
							You've been invited! Please set your password to continue.
						</p>
					</div>

					{invitationCode && (
						<div className='w-full mb-6 p-4 bg-green-50 border border-green-100 rounded-xl'>
							<div className='flex items-start gap-3'>
								<div className='p-2 bg-green-100 rounded-lg'>
									<svg
										className='w-5 h-5 text-green-600'
										fill='none'
										stroke='currentColor'
										viewBox='0 0 24 24'
									>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
										/>
									</svg>
								</div>
								<div>
									<p className='text-sm font-medium text-green-800'>
										Invitation Verified
									</p>
									<p className='text-xs text-green-600 mt-1'>
										Invitation Code: {invitationCode}
									</p>
								</div>
							</div>
						</div>
					)}

					{generalError && (
						<div className='w-full mb-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 text-sm'>
							<AlertCircle
								size={16}
								className='mt-0.5'
							/>
							<span>{generalError}</span>
						</div>
					)}

					{/* Debug Info - Remove after testing */}
					{debugInfo && (
						<div className='w-full mb-4 p-2 bg-gray-100 border border-gray-300 rounded-lg text-xs text-gray-600 break-all'>
							Debug: {debugInfo}
						</div>
					)}

					<form
						onSubmit={handleSignUpSubmit}
						className='space-y-5'
					>
						<div className='space-y-2'>
							<label className='text-sm font-bold text-gray-900 ml-1'>
								Invitation Code
							</label>
							<input
								type='text'
								value={invitationCode}
								onChange={(e) =>
									setInvitationCode(e.target.value.toUpperCase())
								}
								placeholder='Enter invitation code'
								required
								readOnly={!!invitationCodeFromUrl}
								className={`w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium uppercase tracking-wider ${invitationCodeFromUrl ? 'bg-gray-100' : ''}`}
								suppressHydrationWarning
							/>
						</div>

						<div className='space-y-2'>
							<label className='text-sm font-bold text-gray-900 ml-1'>
								Password
							</label>
							<div className='relative'>
								<input
									type={showPass ? 'text' : 'password'}
									value={password}
									onChange={(e) => setPassword(e.target.value)}
									placeholder='Create a password'
									required
									className='w-full p-4 bg-white border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-gray-50 transition-all text-gray-800 font-medium pr-12'
									suppressHydrationWarning
								/>
								<button
									type='button'
									onClick={() => setShowPass(!showPass)}
									className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400'
								>
									{showPass ? <EyeOff size={20} /> : <Eye size={20} />}
								</button>
							</div>
							<p className='text-xs text-gray-400'>
								Minimum 8 characters with uppercase, lowercase, number, and
								special character
							</p>
						</div>

						<div className='space-y-2'>
							<label className='text-sm font-bold text-gray-900 ml-1'>
								Confirm Password
							</label>
							<div className='relative'>
								<input
									type={showConfirmPass ? 'text' : 'password'}
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									placeholder='Confirm password'
									required
									className={`w-full p-4 bg-white border rounded-2xl outline-none focus:ring-4 transition-all text-gray-800 font-medium pr-12 ${passwordError ? 'border-red-500 focus:ring-red-50' : 'border-gray-200 focus:ring-gray-50'}`}
									suppressHydrationWarning
								/>
								<button
									type='button'
									onClick={() => setShowConfirmPass(!showConfirmPass)}
									className='absolute right-4 top-1/2 -translate-y-1/2 text-gray-400'
								>
									{showConfirmPass ? <EyeOff size={20} /> : <Eye size={20} />}
								</button>
							</div>
						</div>

						{passwordError && (
							<div className='flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl'>
								<AlertCircle size={16} />
								<p className='text-xs font-bold'>Passwords do not match.</p>
							</div>
						)}

						<button
							type='submit'
							disabled={isLoading}
							className='w-full bg-[#1e1e1e] text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-black transition-all disabled:opacity-50'
						>
							{isLoading ? (
								<Loader2
									className='animate-spin mx-auto'
									size={20}
								/>
							) : (
								'Create Account'
							)}
						</button>
					</form>

					<div className='mt-8 text-center'>
						<p className='text-gray-500 text-sm'>
							Already have an account?{' '}
							<Link
								href='/login'
								className='text-blue-600 font-bold hover:underline'
							>
								Sign In
							</Link>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}
